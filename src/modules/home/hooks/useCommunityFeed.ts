import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getFeeds,
  likePost as likeAdminPost,
} from "../services/home.service";

import {
  getSocialFeeds,
  likePost as likeSocialPost,
} from "@/modules/social/services/social.service";

import { useChurchStore } from "@/store/churchStore";

import { useAuthStore } from "@/store/authStore";

import {
  useBlockedIds,
  useBlockedUsersStore,
} from "@/modules/moderation/store/blockedUsersStore";

import { likeKey, useLikeStore } from "@/store/likeStore";

import { sortNewestFirst } from "@/utils/date/postAge";

import { isFromBlockedAuthor } from "@/modules/moderation/utils/postAuthor";

// Merges TWO genuinely different feed sources into one list, per
// what was actually asked for — users should see and interact
// with everything in one place, not just one source:
//
// 1. The church's own admin announcements/events —
//    POST /portal/{tenantId}/feeds (home.service.ts). useHome.ts
//    already consumes this correctly for Home's community card.
// 2. User-posted forum content —
//    GET /portal/Socials/GetFeeds?userId=... (social.service.ts).
//    This is what the social module's own useSocialFeeds() hits.
//
// Each item is tagged with _source so liking routes to the right
// endpoint per post's real origin — the two use different
// endpoints and payload shapes (confirmed: admin posts use
// POST /portal/{tenantId}/feeds/like with an explicit isLike
// flag; social posts use POST /portal/Socials/LikePost with no
// such flag, presumably toggling server-side).
//
// There's no reliable real timestamp on either source (both send
// pre-formatted relative strings like "10 days ago" — see
// formatDevotionalDate.ts) — so these can't be genuinely
// interleaved by recency, just concatenated. Admin posts are
// shown first since they're typically higher-priority
// announcements, but this is a display choice, not a real merge
// by time.
export default function useCommunityFeed() {
  const tenantId = useChurchStore(
    state => state.tenantId
  );

  const userId = useAuthStore(
    state => state.user?.userId
  );

  const token = useAuthStore(
    state => state.accessToken
  );

  // Likes made elsewhere (e.g. on the post detail screen) are laid
  // over the fetched list so they survive going back to it.
  const likeOverrides = useLikeStore(
    state => state.overrides
  );

  const [
    rawFeeds,
    setFeeds,
  ] = useState<any[]>([]);

  const feeds = useMemo(
    () =>
      rawFeeds.map((item: any) => {
        const override =
          likeOverrides[likeKey(item)];

        return override
          ? { ...item, ...override }
          : item;
      }),
    [rawFeeds, likeOverrides]
  );

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const loadFeeds = async (
    isRefresh = false
  ) => {
    if (!tenantId) {
      return;
    }

    try {
      setLoading(true);

      const [
        adminResponse,
        socialResponse,
      ] = await Promise.all([
        getFeeds(tenantId, {
          isRefresh,
        }).catch(
          error => {
            console.log(
              "ADMIN FEED ERROR:",
              error
            );

            return null;
          }
        ),

        userId
          ? getSocialFeeds(
              userId,
              token
            ).catch(error => {
              console.log(
                "SOCIAL FEED ERROR:",
                error
              );

              return null;
            })
          : Promise.resolve(
              null
            ),
      ]);

      const adminFeeds = (
        adminResponse?.object ||
        []
      ).map((item: any) => ({
        ...item,

        _source: "admin",
      }));

      const socialFeeds = (
        Array.isArray(
          socialResponse
        )
          ? socialResponse
          : []
      ).map((item: any) => ({
        ...item,

        _source: "social",
      }));

      // Read straight from the store rather than the hook's
      // closure: this runs after an await, and a block made in the
      // meantime must still apply.
      const blockedNow =
        (userId
          ? useBlockedUsersStore.getState()
              .blockedByUser[userId]
          : undefined) ?? [];

      // Admin and member posts interleaved by how recent they are
      // (the server's `date` is mostly relative text, see postAge.ts).
      // The same post can come back twice (e.g. repeated rows in a
      // response), which duplicates React keys. Keep the first of each.
      const seen = new Set<string>();

      const unique = (list: any[]) =>
        list.filter((item: any) => {
          const key = `${item._source}:${item.postId}`;

          if (item.postId == null) {
            return true;
          }

          if (seen.has(key)) {
            return false;
          }

          seen.add(key);

          return true;
        });

      setFeeds(
        sortNewestFirst(unique([
          ...adminFeeds,
          ...socialFeeds.filter(
            (item: any) =>
              !isFromBlockedAuthor(
                item,
                blockedNow
              )
          ),
        ]))
      );
    } catch (error) {
      console.log(
        "COMMUNITY FEED ERROR:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeeds();
  }, [tenantId, userId]);

  // Blocking someone should make their posts vanish right away, not
  // on the next refresh. This filters the hook's own state (not a
  // copy at render time) on purpose: handleLike(item, index) below
  // addresses posts by array position, so the list the screen maps
  // over has to be the same array that state holds.
  const blockedIds =
    useBlockedIds(userId);

  useEffect(() => {
    if (blockedIds.length === 0) {
      return;
    }

    setFeeds(prev =>
      prev.filter(
        item =>
          !isFromBlockedAuthor(
            item,
            blockedIds
          )
      )
    );
  }, [blockedIds]);

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      await loadFeeds(true);
    } finally {
      setRefreshing(false);
    }
  };

  // For a post the person just created themselves — added
  // directly to the front of the list rather than relying on
  // onRefresh(), since a full refetch just hands back whatever
  // order the backend gives within the social block (no reliable
  // timestamp to sort by, per the note above), which could still
  // land a brand new post anywhere in the middle of that block,
  // not necessarily the top.
  const prependFeed = (
    item: any
  ) => {
    setFeeds(prev => [
      item,
      ...prev,
    ]);
  };

  const handleLike = async (
    item: any,
    index: number
  ) => {
    const key = likeKey(item);

    const previous = {
      isLiked: !!item.isLiked,
      likeCount: item.likeCount || 0,
    };

    const nextIsLiked = !previous.isLiked;

    // Kept in the shared like store, so the detail screen and any
    // other list show the same state.
    useLikeStore.getState().setLike(key, {
      isLiked: nextIsLiked,
      likeCount: Math.max(
        0,
        previous.likeCount +
          (nextIsLiked ? 1 : -1)
      ),
    });

    try {
      if (
        item._source ===
        "social"
      ) {
        const res = await likeSocialPost(
          {
            mobileUserID:
              userId,

            postId:
              item.postId,
          },
          token
        );

        console.log("LIKE RESPONSE (social):", res);
      } else {
        const res = await likeAdminPost({
          tenantId,

          postId: item.postId,

          userId,

          isLike: nextIsLiked,
        });

        console.log("LIKE RESPONSE (admin):", res?.data);
      }
    } catch (error) {
      console.log(
        "LIKE ERROR:",
        error
      );

      // Revert on failure rather than leave the UI showing a like
      // that didn't actually save.
      useLikeStore.getState().setLike(key, previous);
    }
  };

  return {
    feeds,
    loading,
    refreshing,
    onRefresh,
    prependFeed,
    handleLike,
  };
}