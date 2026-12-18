import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Image } from "expo-image";

import Constants from "expo-constants";

import { ChevronRight, FileText, ShieldCheck } from "lucide-react-native";

import PageHeader from "@/components/PageHeader";

import { useTheme } from "@/theme/ThemeContext";

import { PRIVACY_URL, TERMS_URL } from "@/config/legal";

export default function AboutLightCallsScreen() {
  const { colors, resolvedTheme } = useTheme();
    const version = Constants.expoConfig?.version ?? "1.0.0";

  const links = [
    { label: "Privacy Policy", url: PRIVACY_URL, Icon: ShieldCheck },
    { label: "Terms of Use", url: TERMS_URL, Icon: FileText },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader title="About LightCalls" />

      <ScrollView
        contentContainerStyle={{ padding: 20, alignItems: "center", paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={
            resolvedTheme === "dark"
              ? require("../../assets/logo-horizontal-white.png")
              : require("../../assets/logo-horizontal.png")
          }
          contentFit="contain"
          style={styles.logo}
        />

        <Text style={[styles.name, { color: colors.textPrimary }]}>
          LightCalls
        </Text>
        <Text style={[styles.version, { color: colors.textMuted }]}>
          Version {version}
        </Text>

        <Text style={[styles.tagline, { color: colors.primary }]}>
          “Stay connected. Grow in Christ. Shine His light.”
        </Text>

        <Text style={[styles.lead, { color: colors.textPrimary }]}>
          You belong to more than a congregation. You belong to a community.
        </Text>

        <Text style={[styles.body, { color: colors.textSecondary }]}>
          LightCalls is the digital home of FOURSQUARE GOSPEL CHURCH, VGC,
          created to help you stay connected, grow in Christ and participate
          fully in the life of the church.
        </Text>

        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Through LightCalls, you can access devotionals and spiritual
          resources, receive church updates, connect with the church family,
          discover events and programmes, give, join groups and access the
          support and services of the church office.
        </Text>

        <Text style={[styles.verse, { color: colors.textMuted }]}>
          “…that you may declare the praises of Him who called you out of
          darkness into His marvellous light.” 1 Peter 2:9
        </Text>

        <View
          style={[styles.card, { backgroundColor: colors.surface }]}
        >
          {links.map(({ label, url, Icon }, i) => (
            <TouchableOpacity
              key={label}
              activeOpacity={0.8}
              onPress={() => Linking.openURL(url)}
              style={[
                styles.row,
                i > 0 && {
                  borderTopWidth: 1,
                  borderTopColor: colors.divider,
                },
              ]}
            >
              <Icon size={18} color={colors.textSecondary} />
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                {label}
              </Text>
              <ChevronRight size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { width: 110, height: 110, marginTop: 10 },
  name: { fontSize: 26, fontWeight: "800", marginTop: 14 },
  version: { fontSize: 12, marginTop: 4 },
  tagline: { fontSize: 13, fontWeight: "700", fontStyle: "italic", marginTop: 14, textAlign: "center" },
  lead: { fontSize: 15, fontWeight: "700", lineHeight: 22, marginTop: 18, textAlign: "center" },
  verse: { fontSize: 13, fontStyle: "italic", lineHeight: 20, marginTop: 18, textAlign: "center" },
  body: { fontSize: 14, lineHeight: 22, marginTop: 18, textAlign: "center" },
  card: { alignSelf: "stretch", borderRadius: 16, marginTop: 26 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: "600" },
});
