import { HEADER_TOP_PADDING } from "@/theme/layout";

import {
  ActivityIndicator,
  FlatList,
  TextInput,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Image } from "expo-image";

import { ChevronLeft, MessageCircle, Search } from "lucide-react-native";
import { useMemo, useState } from "react";

import useFriends from "@/modules/social/hooks/useFriends";

import { useAuthStore } from "@/store/authStore";
import { useNavigation } from "@react-navigation/native";

import { useBlockedIds } from "@/modules/moderation/store/blockedUsersStore";

import { useTheme } from "@/theme/ThemeContext";

export default function FriendsScreen({ navigation, embedded = false }: any) {
  const [query, setQuery] = useState("");
  const { colors } = useTheme();
  const parentNavigation = useNavigation<any>();
  const nav = navigation || parentNavigation;

  const { friends: all, loading, refreshing, refresh } = useFriends();

  const currentUserId = useAuthStore(state => state.user?.userId);
  const blockedIds = useBlockedIds(currentUserId);

  const friends = useMemo(() => all
    .filter(f => !blockedIds.includes(f.id))
    .filter(f => `${f.fullName} ${f.address || ""}`.toLowerCase().includes(query.trim().toLowerCase())), [all, blockedIds, query]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {!embedded ? (
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => nav.goBack()} hitSlop={8}>
            <ChevronLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.topBarTitle, { color: colors.textPrimary }]}>Friends{friends.length ? ` (${friends.length})` : ""}</Text>
          <View style={{ width: 22 }} />
        </View>
      ) : (
        <View style={[styles.searchBox, { backgroundColor: colors.surface }]}>
          <Search size={16} color={colors.textMuted} />
          <TextInput value={query} onChangeText={setQuery} placeholder="Search friends" placeholderTextColor={colors.textMuted} style={[styles.searchInput, { color: colors.textPrimary }]} />
        </View>
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: 24 }}
        />
      ) : (
        <FlatList
          data={friends}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} />
          }
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              You don't have any friends yet. Connect with members and they will
              show here once they accept.
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                nav.navigate("ConnectionProfile", { id: item.id, name: item.fullName, photo: item.photo })
              }
              style={[styles.row, { borderBottomColor: colors.divider }]}
            >
              {!item.photo?.includes("default") ? (
                <Image
                  cachePolicy="memory-disk"
                  source={{ uri: item.photo }}
                  style={styles.avatar}
                />
              ) : (
                <View
                  style={[
                    styles.avatar,
                    styles.avatarPlaceholder,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Text style={styles.avatarText}>
                    {item.fullName?.trim()?.[0]?.toUpperCase() || "?"}
                  </Text>
                </View>
              )}

              <Text
                numberOfLines={1}
                style={[styles.name, { color: colors.textPrimary }]}
              >
                {item.fullName}
              </Text>

              <TouchableOpacity
                hitSlop={10}
                onPress={() =>
                  nav.navigate("UserChat", {
                    userId: item.id,
                    name: item.fullName,
                  })
                }
              >
                <MessageCircle size={20} color={colors.primary} />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBox: { flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 16, marginTop: 12, borderRadius: 22, paddingHorizontal: 14, height: 42 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: HEADER_TOP_PADDING,
    paddingBottom: 14,
  },
  topBarTitle: { fontSize: 16, fontWeight: "700" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  avatar: { width: 46, height: 46, borderRadius: 23 },
  avatarPlaceholder: { alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontWeight: "700" },
  name: { flex: 1, fontSize: 15, fontWeight: "600" },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 30,
    paddingHorizontal: 20,
  },
});
