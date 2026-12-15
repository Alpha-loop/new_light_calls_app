import { useCallback, useEffect, useState } from "react";

import {
  getMeetupUsers,
  getUserConnections,
  getUserPost,
  getUserProfile,
  requestFriendship,
} from "../services/social.service";

import { toFriendRows, toList } from "../utils/friendRequest";

import { useAuthStore } from "@/store/authStore";
import { useChurchStore } from "@/store/churchStore";

export type ConnectionState = "not_connected" | "requested" | "connected";

const text = (v: any): string => {
  const t = typeof v === "string" ? v.trim() : "";
  return t && t.toLowerCase() !== "null" ? t : "";
};

const nameOf = (v: any): string =>
  typeof v === "string" ? text(v) : text(v?.name);

/**
 * Everything the friend-details screen shows. The profile endpoint,
 * the member list and the friends list are each read defensively:
 * any one of them can come back empty on this backend, and the
 * screen should still show whatever the others gave (the name and
 * photo from the member list or from the row that was tapped).
 */
export default function useConnectionProfile(
  profileUserId: string | undefined,
  hint?: { name?: string; photo?: string }
) {
  const user = useAuthStore(s => s.user);
  const token = useAuthStore(s => s.accessToken);
  const tenantId = useChurchStore(s => s.tenantId);

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<{
    name: string;
    photo: string;
    about: string;
    occupation: string;
    maritalStatus: string;
    churchGroup: string;
    address: string;
  } | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("not_connected");
  const [connecting, setConnecting] = useState(false);

  const load = useCallback(async () => {
    if (!profileUserId || !token || !user?.userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [profileRes, postsRes, friendsRes, membersRes] =
        await Promise.allSettled([
          getUserProfile(profileUserId, token),
          getUserPost(profileUserId, token),
          getUserConnections(user.userId, token),
          tenantId
            ? getMeetupUsers(tenantId, user.userId, token)
            : Promise.resolve([]),
        ]);

      const raw: any =
        profileRes.status === "fulfilled"
          ? profileRes.value?.object ??
            profileRes.value?.data ??
            profileRes.value
          : null;

      const member: any =
        membersRes.status === "fulfilled"
          ? (membersRes.value || []).find(
              (m: any) => m?.id === profileUserId
            )
          : null;

      const name =
        [text(raw?.firstName), text(raw?.lastName)]
          .filter(Boolean)
          .join(" ") ||
        text(raw?.name) ||
        text(member?.fullName) ||
        text(hint?.name);

      setProfile({
        name,
        photo:
          text(raw?.pictureUrl) ||
          text(raw?.photo) ||
          text(member?.photo) ||
          text(hint?.photo),
        about: text(raw?.about) || text(raw?.bio),
        occupation: text(raw?.occupation),
        maritalStatus:
          nameOf(raw?.maritalStatus) ||
          text(raw?.maritalStatusName),
        churchGroup: text(raw?.churchGroup) || text(raw?.ministry),
        address: text(raw?.homeAddress) || text(member?.address),
      });

      setPosts(
        postsRes.status === "fulfilled" ? toList(postsRes.value) : []
      );

      const isFriend =
        friendsRes.status === "fulfilled" &&
        toFriendRows(friendsRes.value, user.userId).some(
          f => f.id === profileUserId
        );

      const status = String(
        raw?.friendshipRequest ?? raw?.friendshipStatus ?? ""
      ).toLowerCase();

      setConnectionState(
        isFriend || status === "approved"
          ? "connected"
          : status === "pending"
          ? "requested"
          : "not_connected"
      );
    } catch (error) {
      console.log("CONNECTION PROFILE ERROR:", error);
    } finally {
      setLoading(false);
    }
  }, [profileUserId, token, user?.userId, tenantId]);

  useEffect(() => {
    load();
  }, [load]);

  const connect = async (): Promise<boolean> => {
    if (!profileUserId || !user?.userId || connecting) return false;

    try {
      setConnecting(true);

      await requestFriendship(
        {
          FriendRequesterID: user.userId,
          FriendApproverID: profileUserId,
        },
        token
      );

      setConnectionState("requested");
      return true;
    } catch (error: any) {
      console.log(
        "CONNECT FAILED:",
        error?.response?.status,
        error?.response?.data
      );
      return false;
    } finally {
      setConnecting(false);
    }
  };

  return {
    loading,
    profile,
    posts,
    connectionState,
    connecting,
    connect,
    isMe: profileUserId === user?.userId,
    reload: load,
  };
}
