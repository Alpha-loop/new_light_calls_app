import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Which announcements the user has already opened. Kept on the
// device so the dot/count survives restarts.
type State = {
  readKeys: string[];
  markRead: (key: string) => void;
  markAllRead: (keys: string[]) => void;
};

const MAX_KEPT = 500;

export const useNotificationReadStore = create<State>()(
  persist(
    set => ({
      readKeys: [],
      markRead: key =>
        set(s =>
          s.readKeys.includes(key)
            ? s
            : { readKeys: [...s.readKeys, key].slice(-MAX_KEPT) }
        ),
      markAllRead: keys =>
        set(s => ({
          readKeys: Array.from(new Set([...s.readKeys, ...keys])).slice(
            -MAX_KEPT
          ),
        })),
    }),
    {
      name: "notification-read",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const notificationKey = (item: any) =>
  String(item?.postId ?? item?.id ?? item?.title ?? "");
