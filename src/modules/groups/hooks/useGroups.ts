import { useGlobalRefresh } from "@/store/refreshStore";
import { useCallback, useEffect, useState } from "react";

import { useChurchStore } from "@/store/churchStore";
import { useAuthStore } from "@/store/authStore";

import { getAllGroups, getMyGroups } from "../services/group.service";
import { Group, GroupDetail } from "../types/group.types";

export default function useGroups() {
  const tenantId = useChurchStore(s => s.tenantId);
  const personId = useAuthStore(s => s.user?.personId);

  const [groups, setGroups] = useState<Group[]>([]);
  const [myGroups, setMyGroups] = useState<GroupDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [allGroupsError, setAllGroupsError] = useState("");
  const [myGroupsError, setMyGroupsError] = useState("");

  console.log("groups", groups);
  console.log("myGroups", myGroups);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!tenantId) {
        setLoading(false);
        return;
      }

      if (!personId) {
        setMyGroups([]);
        setMyGroupsError("Unable to identify the logged-in member.");
      }

      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setAllGroupsError("");
      if (personId) setMyGroupsError("");

      try {
        const requests = [
          getAllGroups(tenantId, 1, 100),
          personId
            ? getMyGroups(tenantId, personId)
            : Promise.resolve([] as GroupDetail[]),
        ] as const;

        const [allResult, mineResult] = await Promise.allSettled(requests);

        if (allResult.status === "fulfilled") {
          setGroups(allResult.value);
        } else {
          setAllGroupsError(
            (allResult.reason as any)?.response?.data?.message ||
              (allResult.reason as any)?.message ||
              "Couldn't load groups."
          );
        }

        if (mineResult.status === "fulfilled") {
          setMyGroups(mineResult.value);
        } else {
          setMyGroupsError(
            (mineResult.reason as any)?.response?.data?.message ||
              (mineResult.reason as any)?.message ||
              "Couldn't load your groups."
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [tenantId, personId]
  );

  useEffect(() => {
    load();
  }, [load]);

  useGlobalRefresh(() => {
    load(true);
  });

  return {
    groups,
    myGroups,
    loading,
    refreshing,
    allGroupsError,
    myGroupsError,
    reload: () => load(),
    onRefresh: () => load(true),
  };
}
