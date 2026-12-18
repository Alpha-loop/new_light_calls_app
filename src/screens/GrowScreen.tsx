import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Image } from "expo-image";

import {
  BookOpen,
  Newspaper,
  PlayCircle,
  StickyNote,
} from "lucide-react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import HubRow from "@/components/HubRow";

import SectionHeading from "@/components/SectionHeading";

import useHome from "@/modules/home/hooks/useHome";

import useRequireAuth from "@/modules/auth/hooks/useRequireAuth";

import { stripHtml } from "@/utils/stripHtml";

import { useAuthStore } from "@/store/authStore";

import { useTheme } from "@/theme/ThemeContext";

export default function GrowScreen({ navigation }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { devotional, feeds, loading, onRefresh, refreshing } = useHome();

  // Latest post categorised "Sermon" in the backend (separate from the
  // Daily Devotional).
  const sermon: any = (feeds as any[]).find(f =>
    /sermon/i.test(f?.postCategoryName || "")
  );
  const { requireAuth } = useRequireAuth();
  const isGuest = useAuthStore(st => st.isGuest);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        gap: 22,
        paddingBottom: insets.bottom + 24,
      }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Text style={[styles.title, { color: colors.textPrimary }]}>Grow</Text>

      <View>
        <SectionHeading
          title="Devotionals"
          actionLabel="Previous"
          onAction={() => navigation.navigate("DevotionalLibrary")}
        />
        {devotional ? (
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() =>
              navigation.navigate("TodayDevotional", { data: devotional })
            }
            style={[styles.card, { backgroundColor: colors.surface }]}
          >
            {devotional.mediaUrl && devotional.mediaUrl !== "null" ? (
              <Image
                source={{ uri: devotional.mediaUrl }}
                cachePolicy="memory-disk"
                contentFit="cover"
                style={styles.cardImage}
              />
            ) : null}
            <View style={{ padding: 14 }}>
              <Text
                numberOfLines={2}
                style={[styles.cardTitle, { color: colors.textPrimary }]}
              >
                {stripHtml(devotional.title)}
              </Text>
              <Text style={[styles.more, { color: colors.primary }]}>
                Read devotional
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>
            {loading ? "Loading…" : "No devotional posted today."}
          </Text>
        )}
      </View>

      {!isGuest ? (
      <View>
        <SectionHeading
          title="Sunday's Sermon"
          actionLabel="Previous"
          onAction={() =>
            navigation.navigate("FeedCategory", {
              title: "Sunday's Sermon",
              match: "sermon",
            })
          }
        />
        {sermon ? (
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() =>
              navigation.navigate("FeedsDetail", { feed: sermon })
            }
            style={[styles.card, { backgroundColor: colors.surface }]}
          >
            {sermon.mediaUrl && sermon.mediaUrl !== "null" ? (
              <Image
                source={{ uri: sermon.mediaUrl }}
                cachePolicy="memory-disk"
                contentFit="cover"
                style={styles.cardImage}
              />
            ) : null}
            <View style={{ padding: 14 }}>
              <Text
                numberOfLines={2}
                style={[styles.cardTitle, { color: colors.textPrimary }]}
              >
                {stripHtml(sermon.title)}
              </Text>
              {stripHtml(sermon.content) ? (
                <Text
                  numberOfLines={4}
                  style={[styles.body, { color: colors.textSecondary }]}
                >
                  {stripHtml(sermon.content)}
                </Text>
              ) : null}
              <Text style={[styles.more, { color: colors.primary }]}>
                Read more
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>
            {loading ? "Loading…" : "No sermon posted yet."}
          </Text>
        )}
      </View>
      ) : null}

      <View style={{ gap: 10 }}>
        <SectionHeading title="Scripture" />
        <HubRow
          Icon={BookOpen}
          title="Read the Bible"
          subtitle="Read, search and journal on scripture"
          onPress={() => navigation.navigate("Bible")}
        />
      </View>

      <View style={{ gap: 10 }}>
        <SectionHeading title="Explore" />
        <HubRow
          Icon={PlayCircle}
          title="Sermons & Media"
          subtitle="Watch and listen to messages"
          onPress={() => navigation.navigate("Media")}
        />
        <HubRow
          Icon={Newspaper}
          title="Blog"
          subtitle="Church articles and teaching"
          onPress={() =>
            navigation.navigate("FeedCategory", {
              title: "Blog",
              match: "blog|article",
            })
          }
        />
        {!isGuest ? (
        <HubRow
          Icon={StickyNote}
          title="My Notes"
          subtitle="Create, browse and search your notes"
          onPress={() =>
            requireAuth(() => navigation.navigate("MyNotes"), {
              message: "Sign in to view your notes.",
            })
          }
        />
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  title: { fontSize: 26, fontWeight: "800" },
  sub: { fontSize: 13, marginTop: 4, lineHeight: 19 },
  card: { borderRadius: 16, overflow: "hidden" },
  cardImage: { width: "100%", height: 150 },
  cat: { fontSize: 10, fontWeight: "800", letterSpacing: 0.6, marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: "800" },
  body: { fontSize: 13, lineHeight: 19, marginTop: 6 },
  more: { fontSize: 12, fontWeight: "800", marginTop: 10 },
});