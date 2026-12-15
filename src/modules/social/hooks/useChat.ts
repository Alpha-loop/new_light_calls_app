import {
  useEffect,
  useState,
} from "react";

import {
  getChatMessages,
  saveMessage,
} from "../services/social.service";

import {
  useAuthStore,
} from "@/store/authStore";

import useRequireAuth from "@/modules/auth/hooks/useRequireAuth";

import { Alert } from "react-native";

import { toList } from "../utils/friendRequest";

import {
  normalizeChatMessage,
  toChronological,
} from "../utils/chatShape";

export default function useChat(
  user2Id: string
) {
  const user =
    useAuthStore(
      state => state.user
    );

  const token =
    useAuthStore(
      state =>
        state.accessToken
    );

  const { requireAuth } =
    useRequireAuth();

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    sending,
    setSending,
  ] = useState(false);

  const [
    messages,
    setMessages,
  ] = useState<any[]>([]);

  const [
    text,
    setText,
  ] = useState("");

  const loadMessages =
    async () => {
      if (
        !user?.userId ||
        !token
      ) {
        return;
      }

      // Without the other person's id the endpoint answers 400 —
      // which is what happened when a conversation was opened from
      // the Messages list (it passed an undefined userId).
      if (!user2Id) {
        console.log(
          "CHAT: no user2Id passed to the chat screen."
        );
        return;
      }

      try {
        setLoading(true);

        const response =
          await getChatMessages(
            user.userId,
            user2Id,
            token
          );

        console.log(
          "CHAT RESPONSE:",
          response
        );

        setMessages(
          toChronological(
            toList(response).map(
              normalizeChatMessage
            )
          )
        );
      } catch (
        error: any
      ) {
        console.log(
          "CHAT LOAD FAILED:",
          error?.response?.status,
          JSON.stringify(error?.response?.data)
        );
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadMessages();
  }, [user?.userId, token, user2Id]);

  const doSendMessage =
    async () => {
      if (!text.trim()) {
        return;
      }

      try {
        setSending(true);

        const payload = {
          SenderId:
            user?.userId,

          RecieverId:
            user2Id,

          text: text.trim(),
        };

        const response =
          await saveMessage(
            payload,
            token
          );

        if (response?.status === false) {
          Alert.alert(
            "Message not sent",
            response?.message ||
              "Please try again."
          );
          return;
        }

        // Was: appended `response` as-is — when the server answers
        // with true / { status } instead of the saved message, that
        // produced an empty bubble. Use the saved message if one came
        // back, otherwise show what was just sent.
        const saved =
          response?.data ?? response?.object ?? response;

        const bubble =
          saved && typeof saved === "object" && (saved.text || saved.message)
            ? saved
            : {
                id: `local-${Date.now()}`,
                senderId: user?.userId,
                text: text.trim(),
                dateSent: new Date().toISOString(),
              };

        setMessages(prev => [
          ...prev,
          normalizeChatMessage(
            bubble,
            prev.length
          ),
        ]);

        setText("");
      } catch (
        error: any
      ) {
        console.log(
          "SEND MESSAGE FAILED:",
          error?.response?.status,
          JSON.stringify(error?.response?.data)
        );

        Alert.alert(
          "Message not sent",
          "Please check your connection and try again."
        );
      } finally {
        setSending(false);
      }
    };

  // Unlike the read side (loadMessages, gated on user?.userId), a
  // guest CAN reach the compose input directly — the send button
  // isn't hidden just because history failed to load. Was: `if
  // (!token) return` — a guest typing a message and hitting send
  // got total silence, no indication anything went wrong.
  const sendMessage = () =>
    requireAuth(
      doSendMessage,
      {
        message:
          "Sign in to send a message.",
      }
    );

  return {
    loading,
    sending,
    messages,
    text,
    setText,
    sendMessage,
  };
}