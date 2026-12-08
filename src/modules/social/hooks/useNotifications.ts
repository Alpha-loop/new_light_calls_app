import { useCallback, useEffect, useRef, useState } from "react";
import { useGlobalRefresh } from "@/store/refreshStore";
import { useChurchStore } from "@/store/churchStore";
import { toList, withRequester } from "../utils/friendRequest";
import { getMeetupUsers, getPendingRequests, approveRequest, declineRequest } from "../services/social.service";
import { useAuthStore } from "@/store/authStore";
import useRequireAuth from "@/modules/auth/hooks/useRequireAuth";

export default function useNotifications() {
  const userId = useAuthStore(state => state.user?.userId);
  const token = useAuthStore(state => state.accessToken);
  const tenantId = useChurchStore(state => state.tenantId);
  const { requireAuth } = useRequireAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(false);

  const loadRequests = useCallback(async (isRefresh = false) => {
    if (!userId || !token || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      const response = await getPendingRequests(userId, token);
      const list = toList(response);
      let members = new Map<string, any>();
      if (list.length && tenantId) {
        try {
          const all = await getMeetupUsers(tenantId, userId, token);
          members = new Map((all || []).map((member: any) => [member.id, member]));
        } catch (e) {
          console.log("Couldn't load member names for requests:", e);
        }
      }
      setRequests(withRequester(list, members));
    } catch (e: any) {
      console.log("FRIEND REQUESTS ERROR:", e);
      setError(e?.response?.data?.message || e?.message || "Couldn't load friend requests.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, token, tenantId]);

  useEffect(() => { loadRequests(); }, [loadRequests]);
  const bumpGlobalRefresh = useGlobalRefresh(() => { loadRequests(true); });

  const updateRequest = useCallback(async (request: any, action: "approve" | "decline") => {
    if (!userId || !token) return;
    const requestId = request?.friendRequesterID;
    const previous = requests;
    setRequests(current => current.filter(item => item.friendRequesterID !== requestId));
    try {
      const payload = { FriendRequesterID: requestId, FriendApproverID: userId };
      if (action === "approve") await approveRequest(payload, token);
      else await declineRequest(payload, token);
      if (action === "approve") bumpGlobalRefresh();
    } catch (e) {
      setRequests(previous);
      console.log(`FRIEND REQUEST ${action.toUpperCase()} ERROR:`, e);
      setError(`Couldn't ${action === "approve" ? "accept" : "decline"} this request. Please try again.`);
    }
  }, [userId, token, requests, bumpGlobalRefresh]);

  const approve = (request: any) => requireAuth(() => updateRequest(request, "approve"), { message: "Sign in to accept friend requests." });
  const decline = (request: any) => requireAuth(() => updateRequest(request, "decline"), { message: "Sign in to manage friend requests." });

  return { loading, refreshing, requests, approve, decline, refresh: () => loadRequests(true), error };
}
