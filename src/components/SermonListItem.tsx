import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Image } from "expo-image";

import {
  BookOpen,
  Headphones,
  Play,
} from "lucide-react-native";

import { SermonItem } from "@/modules/media/types/media.types";

import { useTheme } from "@/theme/ThemeContext";

const formatDate = (iso?: string | null) => {
  if (!iso) return "";

  const d = new Date(iso);

  return isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

// Laid out like TrendingVideoCard so sermons and YouTube videos
// read as one list.
export default function SermonListItem({
  sermon,
  onPress,
}: {
  sermon: SermonItem;
  onPress?: () => void;
}) {
  const { colors } = useTheme();

  const type = (sermon.primaryMediaContentType || "").toLowerCase();

  const isImage = type.startsWith("image/");
  const isVideo = type.startsWith("video/");
  const isAudio = type.startsWith("audio/");

  const thumbnail = isImage
    ? sermon.primaryMediaUrl || sermon.defaultMediaUrl
    : null;

  const meta = [
    formatDate(sermon.sermonDate),
    sermon.mediaCount > 0 ? `${sermon.mediaCount} media` : "",
  ]
    .filter(Boolean)
    .join(" • ");

  const OverlayIcon = isVideo ? Play : isAudio ? Headphones : null;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.thumbnailWrap,
          { backgroundColor: colors.placeholder },
        ]}
      >
        {thumbnail ? (
          <Image
            source={{ uri: thumbnail }}
            cachePolicy="memory-disk"
            contentFit="cover"
            style={styles.thumbnail}
          />
        ) : null}

        {OverlayIcon || !thumbnail ? (
          <View style={styles.overlay}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: colors.surface },
              ]}
            >
              {OverlayIcon ? (
                <OverlayIcon
                  size={22}
                  color={colors.primary}
                  fill={isVideo ? colors.primary : "transparent"}
                />
              ) : (
                <BookOpen size={22} color={colors.primary} />
              )}
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text
          style={[styles.title, { color: colors.textPrimary }]}
          numberOfLines={2}
        >
          {sermon.title?.trim() || "Untitled sermon"}
        </Text>

        {meta ? (
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {meta}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
  },

  thumbnailWrap: {
    width: "100%",
    height: 180,
    position: "relative",
  },

  thumbnail: {
    width: "100%",
    height: "100%",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },

  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  body: { padding: 14 },

  title: { fontSize: 15, fontWeight: "600" },

  meta: { fontSize: 12, marginTop: 6 },
});