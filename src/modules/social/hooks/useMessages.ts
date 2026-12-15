import { useGlobalRefresh } from "@/store/refreshStore";

import {
  useEffect,
  useState,
} from "react";

import {
  getAllMessages,
  getMeetupUsers,
} from "../services/social.service";

import { useChurchStore } from "@/store/churchStore";

import { toList } from "../utils/friendRequest";

import {
  conversationNeedsMembers,
  normalizeConversation,
} from "../utils/chatShape";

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

  const tenantId = useChurchStore(
    state => state.tenantId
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

        // See chatShape.ts: the server nests each person as
        // { userId, person: { firstName, lastName, photo } }. This
        // gives every conversation a usable `sender` (the other
        // person) with a real id, name and photo, so the inbox shows
        // who it's with and opening it passes a real user2Id.
        const items = toList(response);

        let members = new Map<string, any>();

        if (
          tenantId &&
          conversationNeedsMembers(items, user.userId)
        ) {
          try {
            const list = await getMeetupUsers(
              tenantId,
              user.userId,
              token
            );

            members = new Map(
              (list || []).map(
                (m: any) => [m.id, m]
              )
            );
          } catch (e) {
            console.log(
              "Couldn't load member names for messages:",
              e
            );
          }
        }

        setMessages(
          items.map(item =>
            normalizeConversation(
              item,
              user.userId,
              members
            )
          )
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
  }, [user?.userId, token, tenantId]);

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