import { HEADER_TOP_PADDING } from "@/theme/layout";

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Image } from "expo-image";

import {
  ChevronLeft,
  Mail,
  Phone,
} from "lucide-react-native";

import useChurchOffice from "@/modules/churchOffice/hooks/useChurchOffice";

import { useTheme } from "@/theme/ThemeContext";

// Accent for the line under each title — fixed (not a theme
// token) because it sits on top of a photo.
const ACCENT = "#FACC15";

export default function ChurchOfficeScreen({
  navigation,
}: any) {
  const { colors } = useTheme();

  const {
    items,
    phone,
    email,
    churchName,
    openItem,
    call,
    sendEmail,
  } = useChurchOffice(navigation);


  // const rmSupport = items.filter(i => i.name !=="support");

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface },
        ]}
      >
        <TouchableOpacity
          onPress={() =>
            navigation.goBack()
          }
          hitSlop={14}
        >
          <ChevronLeft
            size={22}
            color={colors.textPrimary}
          />
        </TouchableOpacity>

        <Text
          style={[
            styles.topBarTitle,
            { color: colors.textPrimary },
          ]}
        >
          Prayer, Care & Requests
        </Text>

        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={
          styles.content
        }
        showsVerticalScrollIndicator={
          false
        }
      >
        <Text
          style={[
            styles.heading,
            { color: colors.textPrimary },
          ]}
        >
          How can we help?
        </Text>

        <Text
          style={[
            styles.subheading,
            { color: colors.textSecondary },
          ]}
        >
          Reach {churchName || "the church"}{" "}
          directly — pick an option below.
        </Text>

        {phone || email ? (
          <View style={styles.contactRow}>
            {phone ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={call}
                style={[
                  styles.contactPill,
                  { backgroundColor: colors.primaryMuted },
                ]}
              >
                <Phone
                  size={16}
                  color={colors.primary}
                />

                <Text
                  style={[
                    styles.contactText,
                    { color: colors.primary },
                  ]}
                >
                  Call
                </Text>
              </TouchableOpacity>
            ) : null}

            {email ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={sendEmail}
                style={[
                  styles.contactPill,
                  { backgroundColor: colors.primaryMuted },
                ]}
              >
                <Mail
                  size={16}
                  color={colors.primary}
                />

                <Text
                  style={[
                    styles.contactText,
                    { color: colors.primary },
                  ]}
                >
                  Email
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {items.length === 0 ? (
          <Text
            style={[
              styles.empty,
              { color: colors.textMuted },
            ]}
          >
            Nothing has been set up here
            yet.
          </Text>
        ) : (
          <View style={styles.grid}>
          {items.map(item => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.9}
              onPress={() =>
                openItem(item)
              }
              style={[
                styles.card,
                { backgroundColor: colors.primary },
              ]}
            >
              {item.imageUrl ? (
                <Image
                  key={item.imageUrl}
                  source={{
                    uri: item.imageUrl,
                  }}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  transition={150}
                  style={
                    StyleSheet.absoluteFill
                  }
                />
              ) : null}

              {/* Keeps white text readable on any photo. */}
              <View
                style={[
                  StyleSheet.absoluteFill,
                  styles.shade,
                ]}
              />

              <Text
                style={styles.cardTitle}
                numberOfLines={2}
              >
                {item.title}
              </Text>

              <View
                style={styles.underline}
              />

              <Text
                style={styles.cardSubtitle}
                numberOfLines={2}
              >
                {item.subtitle}
              </Text>
            </TouchableOpacity>
          ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: HEADER_TOP_PADDING,
    paddingBottom: 14,
  },

  topBarTitle: {
    fontSize: 16,
    fontWeight: "700",
  },

  content: {
    padding: 16,
    paddingBottom: 40,
  },

  heading: {
    fontSize: 24,
    fontWeight: "800",
  },

  subheading: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },

  contactRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },

  contactPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },

  contactText: {
    fontSize: 14,
    fontWeight: "700",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: "48.5%",
    height: 104,
    borderRadius: 16,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    marginBottom: 12,
  },

  shade: {
    backgroundColor: "rgba(0,0,0,0.38)",
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
  },

  underline: {
    width: 40,
    height: 2,
    borderRadius: 2,
    backgroundColor: ACCENT,
    marginTop: 5,
    marginBottom: 5,
  },

  cardSubtitle: {
    color: "#FFFFFF",
    fontSize: 10,
    letterSpacing: 0.8,
    textAlign: "center",
    fontWeight: "500",
  },

  empty: {
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 30,
  },
});
