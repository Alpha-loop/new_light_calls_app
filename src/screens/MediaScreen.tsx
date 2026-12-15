import { useMemo, useState } from "react";

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import useMedia from "@/modules/media/hooks/useMedia";

import useSermons from "@/modules/media/hooks/useSermons";

import MediaSearchBar from "../components/MediaSearchBar";

import MediaTypeToggle, {
  MediaTab,
} from "../components/MediaTypeToggle";

import TrendingVideoCard from "../components/TrendingVideoCard";

import AudioListItem from "../components/AudioListItem";

import SermonListItem from "../components/SermonListItem";

import {
  AudioMedia,
  SermonItem,
  VideoMedia,
} from "@/modules/media/types/media.types";

import { useTheme } from "@/theme/ThemeContext";

type AllItem =
  | { kind: "video"; date: number; video: VideoMedia }
  | { kind: "audio"; date: number; audio: AudioMedia }
  | { kind: "sermon"; date: number; sermon: SermonItem };

export default function ModernMediaScreen({
  navigation,
}: any) {
  const { colors } = useTheme();

  const {
    loading,
    searchText,
    setSearchText,
    filteredMediaVideos,
    allAudios,
  } = useMedia();

  const [
    activeTab,
    setActiveTab,
  ] = useState<MediaTab>(
    "all"
  );

  const {
    sermons,
    loading: sermonsLoading,
    loadingMore,
    error: sermonsError,
    hasMore,
    loadMore,
    reload: reloadSermons,
  } = useSermons(
    activeTab !== "videos",
    searchText
  );

  const openSermon = (sermon: any) =>
    navigation.navigate("SermonDetails", {
      id: sermon.id,
      title: sermon.title,
      thumbnail: sermon.primaryMediaContentType
        ?.toLowerCase()
        .startsWith("image/")
        ? sermon.primaryMediaUrl
        : undefined,
    });

  // "All" = YouTube videos + audio + sermon posts, newest first.
  const allItems = useMemo(() => {
    const t = (d?: string | null) =>
      new Date(d || 0).getTime() || 0;

    const items: AllItem[] = [
      ...filteredMediaVideos.map(video => ({
        kind: "video" as const,
        date: t(video.publishedAt),
        video,
      })),
      ...allAudios.map(audio => ({
        kind: "audio" as const,
        date: t(audio.dateAdded),
        audio,
      })),
      ...sermons.map(sermon => ({
        kind: "sermon" as const,
        date: t(sermon.sermonDate),
        sermon,
      })),
    ];

    return items.sort((a, b) => b.date - a.date);
  }, [filteredMediaVideos, allAudios, sermons]);

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      contentContainerStyle={
        styles.content
      }
      showsVerticalScrollIndicator={
        false
      }
    >
      <MediaSearchBar
        value={searchText}
        onChangeText={
          setSearchText
        }
      />

      <MediaTypeToggle
        active={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === "all" ? (
        <View>
          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.textPrimary },
              ]}
            >
              All Sermons & Media
            </Text>
          </View>

          {loading && sermonsLoading ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginVertical: 40 }}
            />
          ) : allItems.length > 0 ? (
            <>
              {allItems.map(item =>
                item.kind === "video" ? (
                  <TrendingVideoCard
                    key={`v-${item.video.videoId}`}
                    video={item.video}
                    onPress={() =>
                      navigation.navigate(
                        "ViewVideoDetails",
                        {
                          data: item.video,

                          videoDetails:
                            filteredMediaVideos,
                        }
                      )
                    }
                  />
                ) : item.kind === "audio" ? (
                  <AudioListItem
                    key={`a-${item.audio.id}`}
                    audio={item.audio}
                    onPress={() => {}}
                  />
                ) : (
                  <SermonListItem
                    key={`s-${item.sermon.id}`}
                    sermon={item.sermon}
                    onPress={() => openSermon(item.sermon)}
                  />
                )
              )}

              {hasMore ? (
                <TouchableOpacity
                  onPress={loadMore}
                  disabled={loadingMore}
                  style={{
                    alignSelf: "center",
                    paddingVertical: 10,
                  }}
                >
                  {loadingMore ? (
                    <ActivityIndicator color={colors.primary} />
                  ) : (
                    <Text
                      style={[
                        styles.viewAll,
                        { color: colors.primary },
                      ]}
                    >
                      Load more
                    </Text>
                  )}
                </TouchableOpacity>
              ) : null}

              {sermonsError ? (
                <TouchableOpacity
                  onPress={reloadSermons}
                  style={{ alignSelf: "center" }}
                >
                  <Text
                    style={[
                      styles.emptyText,
                      { color: colors.textMuted },
                    ]}
                  >
                    {sermonsError} Tap to retry.
                  </Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : (
            <Text
              style={[
                styles.emptyText,
                { color: colors.textMuted },
              ]}
            >
              {searchText
                ? "Nothing matches your search."
                : "Nothing here yet — check back soon."}
            </Text>
          )}
        </View>
      ) : activeTab ===
      "videos" ? (
        <View>
          <View
            style={
              styles.sectionHeader
            }
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.textPrimary },
              ]}
            >
              Trending in Media
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginVertical: 40 }}
            />
          ) : filteredMediaVideos.length >
          0 ? (
            filteredMediaVideos.map(
              video => (
                <TrendingVideoCard
                  key={
                    video.videoId
                  }
                  video={video}
                  onPress={() =>
                    navigation.navigate(
                      "ViewVideoDetails",
                      {
                        data: video,

                        videoDetails:
                          filteredMediaVideos,
                      }
                    )
                  }
                />
              )
            )
          ) : (
            <Text
              style={[
                styles.emptyText,
                { color: colors.textMuted },
              ]}
            >
              {searchText
                ? "No videos match your search."
                : "No videos yet — check back once your church's channel has content."}
            </Text>
          )}
        </View>
      ) : (
        <View>
          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.textPrimary },
              ]}
            >
              Sermons
            </Text>
          </View>

          {sermonsLoading ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginVertical: 40 }}
            />
          ) : sermonsError ? (
            <View style={{ alignItems: "center" }}>
              <Text
                style={[
                  styles.emptyText,
                  { color: colors.textMuted },
                ]}
              >
                {sermonsError}
              </Text>

              <TouchableOpacity onPress={reloadSermons}>
                <Text
                  style={[
                    styles.viewAll,
                    { color: colors.primary },
                  ]}
                >
                  Try again
                </Text>
              </TouchableOpacity>
            </View>
          ) : sermons.length > 0 ? (
            <>
              {sermons.map(sermon => (
                <SermonListItem
                  key={sermon.id}
                  sermon={sermon}
                  onPress={() => openSermon(sermon)}
                />
              ))}

              {hasMore ? (
                <TouchableOpacity
                  onPress={loadMore}
                  disabled={loadingMore}
                  style={{
                    alignSelf: "center",
                    paddingVertical: 10,
                  }}
                >
                  {loadingMore ? (
                    <ActivityIndicator color={colors.primary} />
                  ) : (
                    <Text
                      style={[
                        styles.viewAll,
                        { color: colors.primary },
                      ]}
                    >
                      Load more
                    </Text>
                  )}
                </TouchableOpacity>
              ) : null}
            </>
          ) : (
            <Text
              style={[
                styles.emptyText,
                { color: colors.textMuted },
              ]}
            >
              {searchText
                ? "No sermons match your search."
                : "No sermons yet — check back soon."}
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    padding: 16,

    gap: 18,
  },

  sectionHeader: {
    flexDirection: "row",

    justifyContent:
      "space-between",

    alignItems: "center",

    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 17,

    fontWeight: "700",
  },

  viewAll: {
    fontSize: 13,

    fontWeight: "600",
  },

  emptyText: {
    fontSize: 13,

    textAlign: "center",

    paddingVertical: 24,
  },
});