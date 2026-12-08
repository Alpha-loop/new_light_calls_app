import { useCallback, useEffect, useState } from "react";

import { useFocusEffect } from "@react-navigation/native";

import {
  getMeetupUsers,
  getUserConnections,
} from "../services/social.service";

import {
  friendRowsNeedMembers,
  toFriendRows,
} from "../utils/friendRequest";

import { useAuthStore } from "@/store/authStore";
import { useGlobalRefresh } from "@/store/refreshStore";
import { useChurchStore } from "@/store/churchStore";

export type Friend = {
  id: string;
  fullName: string;
  photo?: string;
  address?: string;
};

// The signed-in person's accepted friends. Reloads every time the
// screen is focused so a request accepted a moment ago shows up.
export default function useFriends() {
  const userId = useAuthStore(state => state.user?.userId);
  const token = useAuthStore(state => state.accessToken);
  const tenantId = useChurchStore(state => state.tenantId);

  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!userId || !token) {
      setLoading(false);
      return;
    }

    try {
      const body = await getUserConnections(userId, token);

      if (__DEV__) {
        console.log(
          "FRIENDS RAW:",
          JSON.stringify(body)?.slice(0, 300)
        );
      }

      let members = new Map<string, any>();

      if (friendRowsNeedMembers(body) && tenantId) {
        try {
          const list = await getMeetupUsers(tenantId, userId, token);
          members = new Map((list || []).map((m: any) => [m.id, m]));
        } catch (e) {
          console.log("Couldn't load member names for friends:", e);
        }
      }

      setFriends(toFriendRows(body, userId, members));
    } catch (error) {
      console.log("FRIENDS ERROR:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, token, tenantId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useGlobalRefresh(load);

  const refresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  return { friends, loading, refreshing, refresh };
}
