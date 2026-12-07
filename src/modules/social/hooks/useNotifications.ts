import { useGlobalRefresh } from "@/store/refreshStore";
import { useEffect, useState } from "react";

import { useChurchStore } from "@/store/churchStore";

import { toList, withRequester } from "../utils/friendRequest";

import {
  getMeetupUsers,
  getPendingRequests,
  approveRequest,
  declineRequest,
} from "../services/social.service";

import { useAuthStore } from "@/store/authStore";

import useRequireAuth from "@/modules/auth/hooks/useRequireAuth";

export default function useNotifications() {
  const user =
    useAuthStore(
      state => state.user
    );

  const token =
    useAuthStore(
      state => state.accessToken
    );

  const tenantId =
    useChurchStore(
      state => state.tenantId
    );

  const { requireAuth } =
    useRequireAuth();

  const [
    requests,
    setRequests,
  ] = useState<any[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const loadRequests =
    async () => {
      if (
        !user?.userId ||
        !token
      ) {
        return;
      }

      try {
        setLoading(true);

        const response =
          await getPendingRequests(
            user.userId,
            token
          );

        const list = toList(response);

        if (__DEV__) {
          console.log(
            "PENDING SAMPLE:",
            JSON.stringify(list[0])?.slice(0, 400)
          );
        }

        let members = new Map<string, any>();

        if (list.length && tenantId) {
          try {
            const all = await getMeetupUsers(
              tenantId,
              user.userId,
              token
            );
            members = new Map(
              (all || []).map((m: any) => [m.id, m])
            );
          } catch (e) {
            console.log("Couldn't load member names for requests:", e);
          }
        }

        setRequests(
          withRequester(list, members)
        );
      } catch (
        error
      ) {
        console.log(
          error
        );
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadRequests();
  }, []);

  useGlobalRefresh(() => {
    loadRequests();
  });

  // A guest never actually sees a request card to tap in the
  // first place — loadRequests() above already returns an empty
  // list for them. These guards are here for defensive
  // completeness (e.g. if this ever gets called some other way),
  // not because a guest can realistically trigger them today.
  const doApprove =
    async (
      request: any
    ) => {
      try {
        await approveRequest(
          {
            FriendRequesterID:
              request.friendRequesterID,

            FriendApproverID:
              user?.userId,
          },
          token!
        );

        loadRequests();
      } catch (
        error
      ) {
        console.log(
          error
        );
      }
    };

  const doDecline =
    async (
      request: any
    ) => {
      try {
        await declineRequest(
          {
            FriendRequesterID:
              request.friendRequesterID,

            FriendApproverID:
              user?.userId,
          },
          token!
        );

        loadRequests();
      } catch (
        error
      ) {
        console.log(
          error
        );
      }
    };

  const approve = (
    request: any
  ) =>
    requireAuth(
      () => doApprove(request),
      {
        message:
          "Sign in to accept friend requests.",
      }
    );

  const decline = (
    request: any
  ) =>
    requireAuth(
      () => doDecline(request),
      {
        message:
          "Sign in to manage friend requests.",
      }
    );

    

  return {
    loading,

    requests,

    approve,

    decline,

    refresh:
      loadRequests,
  };
}