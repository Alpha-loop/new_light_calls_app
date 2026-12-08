import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Image } from "expo-image";
import { Search } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import useNotifications from "@/modules/social/hooks/useNotifications";
import { useTheme } from "@/theme/ThemeContext";

type Props = { onCountChange?: (count: number) => void };

export default function FriendRequestsTab({ onCountChange }: Props) {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const { loading, requests, approve, decline, refresh, error } = useNotifications();
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => requests.filter((item: any) =>
    String(item?.friendRequester?.name || "Member").toLowerCase().includes(query.trim().toLowerCase())
  ), [requests, query]);

  useEffect(() => onCountChange?.(requests.length), [requests.length, onCountChange]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.search, { backgroundColor: colors.surface }]}>
        <Search size={16} color={colors.textMuted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search requests" placeholderTextColor={colors.textMuted} style={[styles.searchInput, { color: colors.textPrimary }]} />
      </View>
      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
      {loading && requests.length === 0 ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 28 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item: any, index) => String(item.friendRequesterID ?? index)}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          ListHeaderComponent={<View style={styles.heading}><Text style={[styles.title, { color: colors.textPrimary }]}>Friend requests</Text><Text style={[styles.subtitle, { color: colors.textMuted }]}>{requests.length} pending {requests.length === 1 ? "request" : "requests"}</Text></View>}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.textMuted }]}>{query ? "No requests match your search." : "You don't have any friend requests right now."}</Text>}
          renderItem={({ item }: any) => {
            const person = item?.friendRequester;
            const name = person?.name || "Member";
            return (
              <View style={[styles.card, { backgroundColor: colors.surface }]}>
                <TouchableOpacity style={styles.person} activeOpacity={0.85} onPress={() => person?.id && navigation.navigate("ConnectionProfile", { id: person.id })}>
                  {person?.pictureUrl ? <Image source={{ uri: person.pictureUrl }} cachePolicy="memory-disk" style={styles.avatar} /> : <View style={[styles.avatar, styles.fallback, { backgroundColor: colors.primary }]}><Text style={styles.initial}>{name.trim()[0]?.toUpperCase() || "?"}</Text></View>}
                  <View style={{ flex: 1 }}><Text style={[styles.name, { color: colors.textPrimary }]}>{name}</Text><Text style={[styles.caption, { color: colors.textMuted }]}>Church member</Text></View>
                </TouchableOpacity>
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => decline(item)} style={[styles.action, { backgroundColor: colors.surfaceAlt }]}><Text style={[styles.actionText, { color: colors.textSecondary }]}>Decline</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => approve(item)} style={[styles.action, { backgroundColor: colors.primary }]}><Text style={[styles.actionText, { color: "#FFFFFF" }]}>Accept request</Text></TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  search: { flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 16, marginTop: 12, borderRadius: 22, paddingHorizontal: 14, height: 42 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  heading: { marginBottom: 14 },
  title: { fontSize: 17, fontWeight: "800" },
  subtitle: { fontSize: 12, marginTop: 3 },
  card: { borderRadius: 14, padding: 14, marginBottom: 12 },
  person: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23 },
  fallback: { alignItems: "center", justifyContent: "center" },
  initial: { color: "#FFFFFF", fontWeight: "800" },
  name: { fontSize: 15, fontWeight: "700" },
  caption: { fontSize: 12, marginTop: 3 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  action: { flex: 1, alignItems: "center", paddingVertical: 11, borderRadius: 20 },
  actionText: { fontSize: 13, fontWeight: "700" },
  empty: { textAlign: "center", paddingVertical: 36, fontSize: 13 },
  error: { marginHorizontal: 16, marginTop: 10, fontSize: 12 },
});
