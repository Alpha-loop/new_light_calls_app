import { create } from "zustand";

// Likes the person has just made, kept in memory so every screen that
// shows the same post agrees. The feed list is only fetched once, so
// without this a like made on the detail screen vanished when you went
// back (the list still held its old copy).
export type LikeState = { isLiked: boolean; likeCount: number };

interface State {
  overrides: Record<string, LikeState>;

  setLike: (key: string, value: LikeState) => void;

  clearLike: (key: string) => void;
}

export const likeKey = (item: any) =>
  `${item?._source ?? "admin"}:${item?.postId}`;

export const useLikeStore = create<State>(set => ({
  overrides: {},

  setLike: (key, value) =>
    set(state => ({
      overrides: { ...state.overrides, [key]: value },
    })),

  clearLike: key =>
    set(state => {
      const next = { ...state.overrides };

      delete next[key];

      return { overrides: next };
    }),
}));
