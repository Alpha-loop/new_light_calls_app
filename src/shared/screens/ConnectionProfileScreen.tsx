import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Image } from "expo-image";

import {
  Briefcase,
  Check,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  UserPlus,
  Users,
} from "lucide-react-native";

import PageHeader from "@/components/PageHeader";

import useConnectionProfile from "@/modules/social/hooks/useConnectionProfile";

import { stripHtml } from "@/utils/stripHtml";

import { useTheme } from "@/theme/ThemeContext";

const InfoRow = ({
  Icon,
  label,
  value,
  colors,
  last,
}: {
  Icon: any;
  label: string;
  value: string;
  colors: any;
  last?: boolean;
}) => (
  <View
    style={[
      styles.infoRow,
      !last && {
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
      },
    ]}
  >
    <View
      style={[styles.infoIcon, { backgroundColor: colors.primaryMuted }]}
    >
      <Icon size={16} color={colors.primary} />
    </View>

    <View style={{ flex: 1 }}>
      <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
        {label}
      </Text>
      <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
        {value}
      </Text>
    </View>
  </View>
);

export default function ConnectionProfileScreen({ navigation, route }: any) {
  const { colors } = useTheme();

  // Callers pass `id` (friends list, requests); older ones passed `userId`.
  const params = route.params ?? {};
  const userId: string | undefined = params.id ?? params.userId;

  const {
    loading,
    profile,
    posts,
    connectionState,
    connecting,
    connect,
    isMe,
  } = useConnectionProfile(userId, {
    name: params.name,
    photo: params.photo,
  });

  const name = profile?.name || "Church member";

  const details = [
    { Icon: Briefcase, label: "Occupation", value: profile?.occupation },
    { Icon: Heart, label: "Marital status", value: profile?.maritalStatus },
    { Icon: Users, label: "Church group", value: profile?.churchGroup },
    { Icon: MapPin, label: "Location", value: profile?.address },
  ].filter(d => d.value);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader title="Profile" />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            {profile?.photo && !/default-avatar/i.test(profile.photo) ? (
              <Image
                source={{ uri: profile.photo }}
                cachePolicy="memory-disk"
                style={[styles.avatar, { borderColor: colors.primary }]}
              />
            ) : (
              <View
                style={[
                  styles.avatar,
                  styles.avatarFallback,
                  {
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text style={styles.avatarText}>
                  {name.trim()[0]?.toUpperCase()}
                </Text>
              </View>
            )}

            <Text style={[styles.name, { color: colors.textPrimary }]}>
              {name}
            </Text>

            {profile?.churchGroup ? (
              <Text style={[styles.sub, { color: colors.textMuted }]}>
                {profile.churchGroup}
              </Text>
            ) : null}
          </View>

          {!isMe ? (
            <View style={styles.actions}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate("UserChat", { userId, name })
                }
                style={[styles.btn, { backgroundColor: colors.primary }]}
              >
                <MessageCircle size={16} color="#FFFFFF" />
                <Text style={styles.btnText}>Message</Text>
              </TouchableOpacity>

              {connectionState === "connected" ? (
                <View
                  style={[styles.btn, { backgroundColor: colors.primaryMuted }]}
                >
                  <Check size={16} color={colors.primary} />
                  <Text style={[styles.btnText, { color: colors.primary }]}>
                    Friends
                  </Text>
                </View>
              ) : connectionState === "requested" ? (
                <View
                  style={[styles.btn, { backgroundColor: colors.surface }]}
                >
                  <Clock size={16} color={colors.textMuted} />
                  <Text style={[styles.btnText, { color: colors.textMuted }]}>
                    Requested
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={connecting}
                  onPress={connect}
                  style={[
                    styles.btn,
                    {
                      backgroundColor: colors.surface,
                      borderWidth: 1.5,
                      borderColor: colors.primary,
                      opacity: connecting ? 0.7 : 1,
                    },
                  ]}
                >
                  <UserPlus size={16} color={colors.primary} />
                  <Text style={[styles.btnText, { color: colors.primary }]}>
                    {connecting ? "Sending..." : "Connect"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null}

          {profile?.about ? (
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                About
              </Text>
              <Text style={[styles.about, { color: colors.textSecondary }]}>
                {stripHtml(profile.about)}
              </Text>
            </View>
          ) : null}

          {details.length ? (
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              {details.map((d, i) => (
                <InfoRow
                  key={d.label}
                  Icon={d.Icon}
                  label={d.label}
                  value={d.value as string}
                  colors={colors}
                  last={i === details.length - 1}
                />
              ))}
            </View>
          ) : null}

          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Posts{posts.length ? ` (${posts.length})` : ""}
          </Text>

          {posts.length ? (
            <View style={{ gap: 12 }}>
              {posts.map((p: any, index: number) => (
                <View
                  key={p?.postId ?? p?.id ?? index}
                  style={[styles.post, { backgroundColor: colors.surface }]}
                >
                  {p?.date ? (
                    <Text style={[styles.postDate, { color: colors.textMuted }]}>
                      {String(p.date)}
                    </Text>
                  ) : null}

                  <Text style={[styles.postBody, { color: colors.textPrimary }]}>
                    {stripHtml(p?.content)}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.empty, { color: colors.textMuted }]}>
              {isMe ? "You haven't posted yet." : `${name.split(" ")[0]} hasn't posted yet.`}
            </Text>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },

  hero: { alignItems: "center" },

  avatar: { width: 110, height: 110, borderRadius: 55, borderWidth: 3 },

  avatarFallback: { alignItems: "center", justifyContent: "center" },

  avatarText: { color: "#FFFFFF", fontSize: 40, fontWeight: "700" },

  name: { fontSize: 22, fontWeight: "800", marginTop: 14, textAlign: "center" },

  sub: { fontSize: 13, marginTop: 4 },

  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },

  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 24,
    paddingVertical: 13,
  },

  btnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },

  card: { borderRadius: 16, padding: 16, marginTop: 18 },

  cardTitle: { fontSize: 16, fontWeight: "800", marginBottom: 8 },

  about: { fontSize: 14, lineHeight: 21 },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 11,
  },

  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },

  infoLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.4 },

  infoValue: { fontSize: 14, fontWeight: "600", marginTop: 1 },

  sectionTitle: { fontSize: 17, fontWeight: "800", marginTop: 26, marginBottom: 12 },

  post: { borderRadius: 14, padding: 14 },

  postDate: { fontSize: 11, marginBottom: 6 },

  postBody: { fontSize: 14, lineHeight: 20 },

  empty: { textAlign: "center", marginTop: 12, fontSize: 14 },
});
