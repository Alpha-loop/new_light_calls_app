import { useCallback, useEffect, useState } from "react";

import { getFeeds } from "@/modules/home/services/home.service";

import { useChurchStore } from "@/store/churchStore";

import {
  notificationKey,
  useNotificationReadStore,
} from "@/store/notificationReadStore";

import { useGlobalRefresh } from "@/store/refreshStore";

import { sortNewestFirst } from "@/utils/date/postAge";

// Church announcements/blogs shown on the Notifications screen
// (forum posts are left out on purpose), plus which are unread.
export default function useAnnouncements() {
  const tenantId = useChurchStore(state => state.tenantId);
  const readKeys = useNotificationReadStore(state => state.readKeys);

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!tenantId) return;

      try {
        setLoading(true);

        const res = await getFeeds(tenantId, { isRefresh });

        const seen = new Set<string>();

        const list = (res?.object || [])
          .filter(
            (item: any) =>
              String(item.postCategoryName || "")
                .trim()
                .toLowerCase() !== "forum"
          )
          .filter((item: any) => {
            const key = notificationKey(item);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .map((item: any) => ({ ...item, _source: "admin" }));

        setItems(sortNewestFirst(list));
      } catch (e) {
        console.log("ANNOUNCEMENTS ERROR:", e);
      } finally {
        setLoading(false);
      }
    },
    [tenantId]
  );

  useEffect(() => {
    load();
  }, [load]);

  useGlobalRefresh(() => {
    load(true);
  });

  const unreadCount = items.filter(
    item => !readKeys.includes(notificationKey(item))
  ).length;

  return { announcements: items, loading, refresh: load, unreadCount, readKeys };
}
