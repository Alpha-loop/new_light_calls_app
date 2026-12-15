// The chat endpoints' response shapes aren't documented, and the
// screens assumed fields that aren't there: the Messages list read
// item.sender / item.reciever as { id, name, pictureUrl }, but the
// live response nests the other person as a member-style object
// ({ userId, person: { firstName, lastName, ... }, friendshipRequest }).
// So the list showed no name, and opening a conversation passed an
// undefined userId to the chat screen — which is what made
// GetAllChatMessagesForAConnection answer 400 on the receiver's side.
//
// These helpers accept every person shape seen on this backend and
// hand the screens the shape they already expect, so Classic and
// Modern both work without changing their rendering.

export type ChatPerson = {
  id?: string;
  name?: string;
  pictureUrl?: string | null;
};

const isObject = (v: any) =>
  v !== null && typeof v === "object" && !Array.isArray(v);

export const toChatPerson = (raw: any): ChatPerson | null => {
  if (!isObject(raw)) return null;

  const person = isObject(raw.person) ? raw.person : raw;

  const id =
    raw.id ?? raw.userId ?? raw.userID ?? person.userId ?? person.id;

  const fullName = `${person.firstName ?? ""} ${person.lastName ?? ""}`.trim();

  const name =
    raw.name ?? raw.fullName ?? person.name ?? (fullName || undefined);

  const pictureUrl =
    raw.pictureUrl ?? raw.photo ?? person.pictureUrl ?? person.photo ?? null;

  if (!id && !name) return null;

  return { id, name, pictureUrl };
};

// Every person-like object sitting directly on a conversation item
// (sender, reciever, receiver, friend, user, connection, … — whatever
// the backend calls it), except the message itself.
const peopleOn = (item: any): ChatPerson[] => {
  if (!isObject(item)) return [];

  return Object.entries(item)
    .filter(([key, value]) => key !== "messages" && key !== "message" && isObject(value))
    .map(([, value]) => toChatPerson(value))
    .filter((p): p is ChatPerson => !!p);
};

const messageOf = (item: any) =>
  isObject(item?.messages) ? item.messages : isObject(item?.message) ? item.message : item;

export const senderIdOf = (m: any): string | undefined =>
  m?.senderId ?? m?.SenderId ?? m?.senderID ?? m?.sender?.id ?? m?.sender?.userId;

export const receiverIdOf = (m: any): string | undefined =>
  m?.recieverId ?? m?.RecieverId ?? m?.receiverId ?? m?.ReceiverId ??
  m?.reciever?.id ?? m?.reciever?.userId ?? m?.receiver?.id;

export const textOf = (m: any): string =>
  m?.text ?? m?.message ?? m?.content ?? m?.body ?? "";

// Works out who the conversation is with (the person who isn't me).
export const otherPersonOf = (
  item: any,
  myUserId: string | undefined,
  membersById: Map<string, any> = new Map()
): ChatPerson | null => {
  const people = peopleOn(item);

  let other =
    people.find(p => p.id && p.id !== myUserId && p.name) ??
    people.find(p => p.id && p.id !== myUserId) ??
    null;

  if (!other) {
    // Fall back to the ids on the latest message.
    const m = messageOf(item);
    const s = senderIdOf(m);
    const r = receiverIdOf(m);
    const id = s && s !== myUserId ? s : r && r !== myUserId ? r : undefined;
    if (id) other = { id };
  }

  if (other?.id && (!other.name || !other.pictureUrl)) {
    const member = membersById.get(other.id);
    if (member) {
      other = {
        ...other,
        name: other.name || member.fullName?.trim(),
        pictureUrl: other.pictureUrl || member.photo || null,
      };
    }
  }

  return other;
};

// Re-shapes a conversation so `sender` is the other person and
// `reciever` is me — the existing screens pick "whichever of the two
// isn't me", so they now land on the right person with a real id,
// name and photo. The latest message text stays at item.messages.text.
export const normalizeConversation = (
  item: any,
  myUserId: string | undefined,
  membersById?: Map<string, any>
) => {
  const other = otherPersonOf(item, myUserId, membersById);
  const m = messageOf(item);

  return {
    ...item,
    sender: other ?? { id: undefined, name: undefined, pictureUrl: null },
    reciever: { id: myUserId },
    messages: {
      ...(isObject(item?.messages) ? item.messages : {}),
      text: textOf(m),
    },
  };
};

export const conversationNeedsMembers = (
  items: any[],
  myUserId: string | undefined
) =>
  items.some(item => {
    const other = otherPersonOf(item, myUserId);
    return !other?.name;
  });

// One chat bubble: the screens read item.senderId and item.text.
export const dateOf = (m: any): number | null => {
  const raw =
    m?.dateSent ?? m?.DateSent ?? m?.createdAt ?? m?.dateCreated ??
    m?.timeSent ?? m?.sentAt ?? m?.timestamp ?? m?.date;
  if (!raw) return null;
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? null : t;
};

export const normalizeChatMessage = (m: any, index: number) => ({
  ...m,
  id: m?.id ?? `msg-${index}`,
  senderId: senderIdOf(m),
  text: textOf(m),
  sentAt: dateOf(m),
});

// Oldest first, newest last — the order a chat reads in.
// GetAllChatMessagesForAConnection returns newest first (the first
// message, "Hello how are you…", came back last), which is why a
// received message sat above the reply to it. When the messages
// carry a date they're sorted by it (ties keep server order);
// without dates the server's newest-first list is simply reversed.
export const toChronological = (messages: any[]) => {
  const dated = messages.filter(m => m.sentAt != null).length;

  if (dated === 0) {
    return [...messages].reverse();
  }

  return messages
    .map((m, i) => ({ m, i }))
    .sort((a, b) => {
      const ta = a.m.sentAt ?? Number.POSITIVE_INFINITY;
      const tb = b.m.sentAt ?? Number.POSITIVE_INFINITY;
      return ta !== tb ? ta - tb : a.i - b.i;
    })
    .map(x => x.m);
};
