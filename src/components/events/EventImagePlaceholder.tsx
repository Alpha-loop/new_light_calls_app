import { StyleSheet, View } from "react-native";

import { Image } from "expo-image";

import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "@/theme/ThemeContext";

interface Props {
  height?: number;

  style?: any;
}

// Shared fallback for any event with no flier. Used by both
// ModernEventCard (events list) and EventDetailsScreen so a missing
// image looks deliberate everywhere: a brand-colour gradient with soft
// decorative circles and the church logo on a white badge.
export default function EventImagePlaceholder({
  height = 140,

  style,
}: Props) {
  const { colors, resolvedTheme } = useTheme();

  const badge = Math.max(44, Math.min(height * 0.5, 84));

  return (
    <View
      style={[
        styles.container,
        { height, backgroundColor: colors.primary },
        style,
      ]}
    >
      <LinearGradient
        colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.45)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View
        style={[
          styles.circle,
          {
            width: height * 1.1,
            height: height * 1.1,
            borderRadius: height * 0.55,
            top: -height * 0.45,
            left: -height * 0.3,
          },
        ]}
      />

      <View
        style={[
          styles.circle,
          {
            width: height * 0.8,
            height: height * 0.8,
            borderRadius: height * 0.4,
            bottom: -height * 0.35,
            right: -height * 0.15,
          },
        ]}
      />

      <View
        style={[
          styles.badge,
          {
            width: badge,
            height: badge,
            borderRadius: badge / 2,
          },
        ]}
      >
        <Image
          source={
            resolvedTheme === "dark"
              ? require("../../../assets/logo-horizontal-white.png")
              : require("../../../assets/logo-horizontal.png")
          }
          contentFit="contain"
          style={{
            width: badge * 0.72,
            height: badge * 0.72,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",

    alignItems: "center",

    justifyContent: "center",

    overflow: "hidden",
  },

  circle: {
    position: "absolute",

    backgroundColor: "rgba(255,255,255,0.10)",
  },

  badge: {
    backgroundColor: "#FFFFFF",

    alignItems: "center",

    justifyContent: "center",

    shadowColor: "#000",

    shadowOpacity: 0.18,

    shadowRadius: 8,

    shadowOffset: { width: 0, height: 3 },

    elevation: 4,
  },
});
