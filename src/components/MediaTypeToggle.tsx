import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  Play,
  BookOpen,
  LayoutGrid,
} from "lucide-react-native";

import { useTheme } from "@/theme/ThemeContext";

export type MediaTab =
  | "all"
  | "videos"
  | "sermons";

interface Props {
  active: MediaTab;

  onChange: (
    tab: MediaTab
  ) => void;
}

export default function MediaTypeToggle({
  active,
  onChange,
}: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() =>
          onChange("all")
        }
        style={[
          styles.pill,
          {
            backgroundColor:
              active === "all"
                ? colors.primary
                : colors.surface,
            borderColor:
              active === "all"
                ? colors.primary
                : colors.border,
          },
        ]}
      >
        <LayoutGrid
          size={16}
          color={
            active === "all"
              ? "#FFFFFF"
              : colors.textSecondary
          }
        />

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={[
            styles.label,
            {
              color:
                active === "all"
                  ? "#FFFFFF"
                  : colors.textSecondary,
            },
          ]}
        >
          All
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() =>
          onChange("videos")
        }
        style={[
          styles.pill,
          {
            backgroundColor:
              active === "videos"
                ? colors.primary
                : colors.surface,
            borderColor:
              active === "videos"
                ? colors.primary
                : colors.border,
          },
        ]}
      >
        <Play
          size={16}

          color={
            active === "videos"
              ? "#FFFFFF"
              : colors.textSecondary
          }

          fill={
            active === "videos"
              ? "#FFFFFF"
              : "transparent"
          }
        />

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={[
            styles.label,
            {
              color:
                active === "videos"
                  ? "#FFFFFF"
                  : colors.textSecondary,
            },
          ]}
        >
          YT Videos
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() =>
          onChange("sermons")
        }
        style={[
          styles.pill,
          {
            backgroundColor:
              active === "sermons"
                ? colors.primary
                : colors.surface,
            borderColor:
              active === "sermons"
                ? colors.primary
                : colors.border,
          },
        ]}
      >
        <BookOpen
          size={16}

          color={
            active === "sermons"
              ? "#FFFFFF"
              : colors.textSecondary
          }
        />

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={[
            styles.label,
            {
              color:
                active === "sermons"
                  ? "#FFFFFF"
                  : colors.textSecondary,
            },
          ]}
        >
          Audio/ Podcast
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",

    gap: 8,
  },

  pill: {
    flex: 1,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    gap: 6,

    borderRadius: 14,

    paddingVertical: 12,

    borderWidth: 1,
  },

  label: {
    fontSize: 14,

    fontWeight: "600",
  },
});