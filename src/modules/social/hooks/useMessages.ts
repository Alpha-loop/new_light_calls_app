import { useGlobalRefresh } from "@/store/refreshStore";

import {
  useEffect,
  useState,
} from "react";

import {
  getAllMessages,
} from "../services/social.service";

import {
  useAuthStore,
} from "@/store/authStore";

export default function useMessages() {
  const user =
    useAuthStore(
      state => state.user
    );

  const token =
    useAuthStore(
      state =>
        state.accessToken
    );

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    messages,
    setMessages,
  ] = useState<any[]>([]);

  const loadMessages =
    async () => {
      if (
        !user?.userId ||
        !token
      ) {
        return;
      }

      try {
        setLoading(true);

        const response =
          await getAllMessages(
            user.userId,
            token
          );

        setMessages(
          response || []
        );
      } catch (
        error
      ) {
        console.log(
          error
        );
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadMessages();

    // Poll so the header can show a badge when a new message lands
    // without the member having to open the inbox or pull to refresh.
    const timer = setInterval(
      loadMessages,
      45000
    );

    return () =>
      clearInterval(timer);
  }, [user?.userId, token]);

  useGlobalRefresh(() => {
    loadMessages();
  });

  const unreadCount = (
    Array.isArray(messages)
      ? messages
      : []
  ).reduce(
    (sum: number, item: any) =>
      sum +
      (Number(
        item?.unreadMessages
      ) || 0),
    0
  );

  return {
    loading,
    messages,
    unreadCount,
    refresh:
      loadMessages,
  };
}