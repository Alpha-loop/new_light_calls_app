import useFriends from "./useFriends";

// The New Chat picker lists the same accepted friends as the Friends
// screen (names resolved from the member list when the server returns
// id-only rows).
export default function useChatFriends() {
  const { friends, loading } = useFriends();

  return { friends, loading };
}
