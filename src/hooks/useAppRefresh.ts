import { useCallback, useState } from "react";

import { useChurchStore } from "@/store/churchStore";

import { useGlobalRefresh } from "@/store/refreshStore";

import { getMinistryProfile } from "@/modules/home/services/home.service";

/**
 * Pull-to-refresh for screens that don't own a data hook of their own
 * (Connect, Giving). Refetches the church profile (banks, online giving,
 * pledge links) into the store, and bumps the app-wide refresh so every
 * mounted data hook reloads as well.
 */
export default function useAppRefresh() {
  const tenantId = useChurchStore(s => s.tenantId);

  const setFullProfile = useChurchStore(s => s.setFullProfile);

  const bumpGlobalRefresh = useGlobalRefresh(() => {});

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    bumpGlobalRefresh();

    try {
      if (tenantId) {
        const res = await getMinistryProfile(tenantId);

        const profile = res?.data ?? res?.object ?? null;

        if (profile) setFullProfile(profile);
      }
    } catch (error) {
      console.log("APP REFRESH ERROR:", error);
    } finally {
      // Keep the spinner up briefly so the pull feels acknowledged
      // even when the network answers instantly.
      setTimeout(() => setRefreshing(false), 600);
    }
  }, [tenantId, bumpGlobalRefresh, setFullProfile]);

  return { refreshing, onRefresh };
}
