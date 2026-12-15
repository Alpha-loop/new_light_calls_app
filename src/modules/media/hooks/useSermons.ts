import { useCallback, useEffect, useRef, useState } from "react";

import { getSermons } from "../services/media.service";

import { SermonItem } from "../types/media.types";

import { useChurchStore } from "@/store/churchStore";

const PAGE_SIZE = 20;

const byNewest = (a: SermonItem, b: SermonItem) =>
  new Date(b.sermonDate || 0).getTime() -
  new Date(a.sermonDate || 0).getTime();

/**
 * Every published sermon — video, audio or plain post — from the
 * Sermons endpoint, newest first. Search runs on the server (after a
 * short pause in typing) and further pages load on request.
 */
export default function useSermons(
  enabled: boolean,
  searchText: string
) {
  const tenantId = useChurchStore(s => s.tenantId);

  const [sermons, setSermons] = useState<SermonItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  // Ignore answers from a search that has since changed.
  const requestId = useRef(0);

  const [search, setSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchText.trim()), 400);
    return () => clearTimeout(t);
  }, [searchText]);

  const fetchPage = useCallback(
    async (nextPage: number, replace: boolean) => {
      if (!tenantId) return;

      const id = ++requestId.current;


      try {
        replace ? setLoading(true) : setLoadingMore(true);
        setError("");

        const res = await getSermons({
          tenantId,
          page: nextPage,
          pageSize: PAGE_SIZE,
          search,
          isPublished: true,
        });

        if (id !== requestId.current) return;

        console.log(
          "SERMONS RESPONSE:",
          JSON.stringify(res)?.slice(0, 400)
        );

        console.log(
          "SERMONS RESPONSE:",
          res
        );

        console.log("Sermons payload: ", tenantId,
          {
            page: nextPage,
            pageSize: PAGE_SIZE,
            search,
            isPublished: true,
          }
        )

        

        const list: SermonItem[] = Array.isArray(res?.object)
          ? res.object
          : Array.isArray(res)
          ? res
          : [];

        setTotal(res?.total ?? list.length);
        setPage(nextPage);

        setSermons(prev => {
          const merged = replace ? list : [...prev, ...list];
          const seen = new Set<string>();

          return merged
            .filter(s => (seen.has(s.id) ? false : seen.add(s.id)))
            .sort(byNewest);
        });
      } catch (e: any) {
        if (id !== requestId.current) return;

        console.log(
          "SERMONS ERROR:",
          e?.response?.status,
          e?.response?.data ?? e?.message
        );

        setError("Couldn't load sermons. Pull down to try again.");
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [search, tenantId]
  );

  useEffect(() => {
    if (enabled) fetchPage(1, true);
  }, [enabled, fetchPage]);

  return {
    sermons,
    loading,
    loadingMore,
    error,
    hasMore: sermons.length < total,
    loadMore: () => {
      if (!loading && !loadingMore && sermons.length < total) {
        fetchPage(page + 1, false);
      }
    },
    reload: () => fetchPage(1, true),
  };
}