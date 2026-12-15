import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Image } from "expo-image";

import { Audio } from "expo-av";

import { WebView } from "react-native-webview";

import {
  BookOpen,
  Calendar,
  ExternalLink,
  Pause,
  Play,
} from "lucide-react-native";

import PageHeader from "@/components/PageHeader";

import useSermonDetails from "@/modules/media/hooks/useSermonDetails";

import { SermonMediaFile } from "@/modules/media/types/media.types";

import { stripHtml } from "@/utils/stripHtml";

import { useTheme } from "@/theme/ThemeContext";

const formatDate = (iso?: string | null) => {
  if (!iso) return "";

  const d = new Date(iso);

  return isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
};

// The system web view plays the file with iOS's own HTML5 video, which
// sidesteps the native video layer that stayed black in the simulator.
function VideoItem({ url }: { url: string }) {
  const html = `<!DOCTYPE html><html><head>
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
    <style>html,body{margin:0;height:100%;background:#000}
    video{width:100%;height:100%;object-fit:contain;background:#000}</style>
    </head><body>
    <video src="${url}" controls playsinline preload="metadata"></video>
    </body></html>`;

  return (
    <View style={styles.videoWrap}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        style={styles.video}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction
        scrollEnabled={false}
        bounces={false}
        onError={e =>
          console.log("SERMON VIDEO WEBVIEW ERROR:", e.nativeEvent?.description)
        }
      />
    </View>
  );
}

function AudioItem({ media, colors }: { media: SermonMediaFile; colors: any }) {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      sound?.unloadAsync();
    };
  }, [sound]);

  const toggle = async () => {
    if (busy) return;

    try {
      setBusy(true);

      if (!sound) {
        await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

        const { sound: s } = await Audio.Sound.createAsync(
          { uri: media.url },
          { shouldPlay: true },
          status => {
            if (status.isLoaded) {
              setPlaying(status.isPlaying);
              if (status.didJustFinish) setPlaying(false);
            }
          }
        );

        setSound(s);
        return;
      }

      playing ? await sound.pauseAsync() : await sound.playAsync();
    } catch (e) {
      console.log("SERMON AUDIO ERROR:", e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={toggle}
      style={[styles.audio, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <View style={[styles.audioBtn, { backgroundColor: colors.primary }]}>
        {busy ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : playing ? (
          <Pause size={18} color="#FFFFFF" fill="#FFFFFF" />
        ) : (
          <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
        )}
      </View>

      <Text
        numberOfLines={1}
        style={[styles.audioTitle, { color: colors.textPrimary }]}
      >
        {media.title || "Listen to this sermon"}
      </Text>
    </TouchableOpacity>
  );
}

export default function SermonDetailsScreen({ route }: any) {
  const { colors } = useTheme();

  const { id, title: hintTitle, thumbnail } = route.params ?? {};

  const { sermon, loading, error, reload } = useSermonDetails(id);

  const images = sermon?.media.filter(m => m.kind === "image") ?? [];
  const videos = sermon?.media.filter(m => m.kind === "video") ?? [];
  const audios = sermon?.media.filter(m => m.kind === "audio") ?? [];
  const files = sermon?.media.filter(m => m.kind === "file") ?? [];

  const date = formatDate(sermon?.sermonDate);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader title="Sermon" />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error || !sermon ? (
        <View style={styles.center}>
          <Text style={[styles.message, { color: colors.textMuted }]}>
            {error || "This sermon couldn't be found."}
          </Text>

          <TouchableOpacity onPress={reload}>
            <Text style={[styles.link, { color: colors.primary }]}>
              Try again
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {images[0]?.url || thumbnail ? (
            <Image
              source={{ uri: images[0]?.url ?? thumbnail }}
              cachePolicy="memory-disk"
              contentFit="cover"
              style={styles.hero}
            />
          ) : null}

          <View style={{ padding: 20 }}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {sermon.title || hintTitle}
            </Text>

            {date ? (
              <View style={styles.row}>
                <Calendar size={14} color={colors.textMuted} />
                <Text style={[styles.meta, { color: colors.textMuted }]}>
                  {date}
                </Text>
              </View>
            ) : null}

            {sermon.scriptureReference ? (
              <View style={styles.row}>
                <BookOpen size={14} color={colors.primary} />
                <Text style={[styles.meta, { color: colors.primary, fontWeight: "700" }]}>
                  {sermon.scriptureReference}
                </Text>
              </View>
            ) : null}

            {sermon.tags.length ? (
              <View style={styles.tags}>
                {sermon.tags.map(tag => (
                  <View
                    key={tag}
                    style={[styles.tag, { backgroundColor: colors.primaryMuted }]}
                  >
                    <Text style={[styles.tagText, { color: colors.primary }]}>
                      {tag}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {videos.map(v => (
              <VideoItem key={v.id} url={v.url} />
            ))}

            {audios.map(a => (
              <AudioItem key={a.id} media={a} colors={colors} />
            ))}

            {sermon.description ? (
              <Text style={[styles.body, { color: colors.textSecondary }]}>
                {stripHtml(sermon.description)}
              </Text>
            ) : null}

            {images.slice(1).map(img => (
              <Image
                key={img.id}
                source={{ uri: img.url }}
                cachePolicy="memory-disk"
                contentFit="cover"
                style={styles.extraImage}
              />
            ))}

            {files.map(f => (
              <TouchableOpacity
                key={f.id}
                onPress={() => Linking.openURL(f.url)}
                style={[styles.audio, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <ExternalLink size={18} color={colors.primary} />
                <Text
                  numberOfLines={1}
                  style={[styles.audioTitle, { color: colors.textPrimary }]}
                >
                  {f.title || "Open attachment"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },

  message: { fontSize: 14, textAlign: "center", marginBottom: 12 },

  link: { fontSize: 14, fontWeight: "700" },

  hero: { width: "100%", height: 240 },

  title: { fontSize: 24, fontWeight: "800", lineHeight: 30 },

  row: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10 },

  meta: { fontSize: 13 },

  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },

  tag: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 5 },

  tagText: { fontSize: 12, fontWeight: "700" },

  videoWrap: { width: "100%", aspectRatio: 16 / 9, borderRadius: 14, overflow: "hidden", backgroundColor: "#000", marginTop: 20 },

  video: { width: "100%", height: "100%", backgroundColor: "#000" },

  videoProblem: { fontSize: 12, color: "#B4413C", marginTop: 6 },

  audio: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginTop: 16,
  },

  audioBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  audioTitle: { flex: 1, fontSize: 14, fontWeight: "600" },

  body: { fontSize: 15, lineHeight: 24, marginTop: 20 },

  extraImage: { width: "100%", height: 220, borderRadius: 14, marginTop: 16 },
});