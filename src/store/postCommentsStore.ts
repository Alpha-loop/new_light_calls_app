import { create } from "zustand";

import { NormalizedComment } from "@/utils/comments";

interface PostCommentsState {
  // Latest known comments per post, keyed by postId. Lets the feed
  // cards show an up-to-date count and lets a post re-opened from a
  // stale list item still show comments made earlier this session.
  byPost: Record<string, NormalizedComment[]>;
  setComments: (postId: string, comments: NormalizedComment[]) => void;
}

export const usePostCommentsStore = create<PostCommentsState>(set => ({
  byPost: {},
  setComments: (postId, comments) =>
    set(s => ({ byPost: { ...s.byPost, [String(postId)]: comments } })),
}));

/** Comment count for a feed item, preferring what this device last saw. */
export function useCommentCount(feed: any): number {
  const local = usePostCommentsStore(
    s => s.byPost[String(feed?.postId)]
  );
  const server = Array.isArray(feed?.comments) ? feed.comments.length : 0;
  return local ? Math.max(local.length, server) : server;
}
