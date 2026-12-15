import { useState } from "react";

import { useNavigation } from "@react-navigation/native";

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

import moment from "moment";

import { CalendarDays, Globe, MessageCircle, Send } from "lucide-react-native";

import PageHeader from "@/components/PageHeader";

import SectionHeading from "@/components/SectionHeading";

import useGroupDetail from "@/modules/groups/hooks/useGroupDetail";

import { findJoinGroupItem } from "@/modules/churchOffice/utils/churchOffice";

import { useChurchStore } from "@/store/churchStore";

import { clean, isMyGroup, scheduleText } from "@/modules/groups/utils";

import { stripHtml } from "@/utils/stripHtml";

import { useTheme } from "@/theme/ThemeContext";
import { useAuthStore } from "@/store/authStore";

// The group endpoint names people a few different ways depending on
// which list they come from, so read whichever is there.
const personName = (person: any): string => {
  const joined = [person?.firstName, person?.lastName]
    .map(clean)
    .filter(Boolean)
    .join(" ");


  return (
    joined ||
    ""
  );
};

const PersonRow = ({
  person,
  subtitle,
  colors,
}: {
  person: any;
  subtitle?: string;
  colors: any;
}) => {
  const name = personName(person) || "Member";

  console.log('joined 2', name)

  const photo = clean(person?.photo);

  return (
    <View style={styles.person}>
      {photo && !/default-avatar/i.test(photo) ? (
        <Image source={{ uri: photo }} style={styles.avatar} />
      ) : (
        <View
          style={[
            styles.avatar,
            styles.avatarFallback,
            { backgroundColor: colors.primaryMuted },
          ]}
        >
          <Text style={{ color: colors.primary, fontWeight: "800" }}>
            {name[0].toUpperCase()}
          </Text>
        </View>
      )}

      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: colors.textPrimary,
            fontWeight: "700",
            fontSize: 14,
          }}
        >
          {name}
        </Text>

        {subtitle ? (
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 1 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

// Everyone in the group, with their role. Long groups show the first
// few and expand on request, so the screen doesn't become a wall of rows.
const MEMBER_PREVIEW = 8;

const MembersSection = ({
  members,
  colors,
}: {
  members: any[];
  colors: any;
}) => {
  const [showAll, setShowAll] = useState(false);

  const shown = showAll ? members : members.slice(0, MEMBER_PREVIEW);

  return (
    <View>
      <SectionHeading title={`Members (${members.length})`} />

      <View style={{ gap: 12 }}>
        {shown.map((m, index) => (
          <PersonRow
            key={m.id ?? index}
            person={m.person}
            subtitle={
              clean(m.position) ||
              (m.isGroupLeader ? "Leader" : "")
            }
            colors={colors}
          />
        ))}
      </View>

      {members.length > MEMBER_PREVIEW ? (
        <TouchableOpacity
          onPress={() => setShowAll(v => !v)}
          style={{ paddingVertical: 12 }}
        >
          <Text style={{ color: colors.primary, fontWeight: "700" }}>
            {showAll ? "Show fewer" : `Show all ${members.length}`}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default function GroupDetailsScreen({ route }: any) {
  const { colors } = useTheme();
  const navigation: any = useNavigation();
  const personId = useAuthStore(s => s.user?.personId);
  const fullProfile: any = useChurchStore(st => st.fullProfile);

  const { group, loading, error, reload } = useGroupDetail(route.params?.id);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <PageHeader title="Group" />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (error || !group) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <PageHeader title="Group" />
        <View style={styles.center}>
          <Text style={{ color: colors.textMuted }}>
            {error || "Group not found."}
          </Text>
          <TouchableOpacity
            onPress={reload}
            style={[styles.btn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.btnText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const image = clean(group.imageUrl);
  const when = scheduleText(group);
  const members =
    group.overview?.totalMembers ?? group.peopleInGroupsCount ?? 0;
  const description = stripHtml(group.description);

  const people = group.peopleInGroups ?? [];
  const managers = group.groupManagers ?? [];
  const events = group.groupEvents ?? [];
  const mine = isMyGroup(group, personId);

  console.log("managers", managers)

  const links = [
    { label: "WhatsApp", url: clean(group.whatsAppUrl), Icon: MessageCircle },
    { label: "Telegram", url: clean(group.telegramUrl), Icon: Send },
    { label: "Website", url: clean(group.websiteUrl), Icon: Globe },
  ].filter(l => l.url);

  // Same "Join a Group" form the home screen opens.
  const joinItem = findJoinGroupItem(fullProfile?.forms);
  const canJoin = !!joinItem?.url && !mine;

  const openJoinForm = () => {
    if (!joinItem?.url) return;
    navigation.navigate("ExternalUrl", {
      title: joinItem.title,
      uri: joinItem.url,
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PageHeader title={group.name} />

      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 22, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {image ? (
          <Image
            source={{ uri: image }}
            cachePolicy="memory-disk"
            contentFit="cover"
            style={styles.hero}
          />
        ) : null}

        <View>
          {clean(group.groupTypeName) ? (
            <Text style={[styles.type, { color: colors.primary }]}>
              {clean(group.groupTypeName).toUpperCase()}
            </Text>
          ) : null}
          <Text style={[styles.name, { color: colors.textPrimary }]}>
            {group.name}
          </Text>
          {when ? (
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {when}
            </Text>
          ) : null}
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {members} {members === 1 ? "member" : "members"}
          </Text>
        </View>

        {mine ? (
          <View style={[styles.note, { backgroundColor: colors.primaryMuted }]}>
            <Text style={{ color: colors.primary, fontWeight: "700" }}>
              You're a member of this group
            </Text>
          </View>
        ) : (
          <View>
            <TouchableOpacity
              disabled={!canJoin}
              onPress={openJoinForm}
              activeOpacity={0.85}
              style={[
                styles.btn,
                {
                  backgroundColor: canJoin ? colors.primary : colors.surface,
                  alignSelf: "stretch",
                },
              ]}
            >
              <Text
                style={[
                  styles.btnText,
                  { color: canJoin ? "#FFFFFF" : colors.textMuted },
                ]}
              >
                {canJoin ? "Join this Group" : "Join form not available"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {description ? (
          <View>
            <SectionHeading title="About" />
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              {description}
            </Text>
          </View>
        ) : null}

        {managers.length ? (
          <View>
            <SectionHeading title="Leaders" />
            <View style={{ gap: 10 }}>
              {managers.map(m => (
                <PersonRow key={m.id} person={m} colors={colors} />
              ))}
            </View>
          </View>
        ) : null}

        {people.length ? (
          <MembersSection members={people} colors={colors} />
        ) : null}

        {events.length ? (
          <View>
            <SectionHeading title="Group Events" />
            <View style={{ gap: 10 }}>
              {events.slice(0, 10).map(e => (
                <View
                  key={e.id}
                  style={[styles.event, { backgroundColor: colors.surface }]}
                >
                  <CalendarDays size={18} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        color: colors.textPrimary,
                        fontWeight: "700",
                        fontSize: 14,
                      }}
                    >
                      {e.eventName}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                      {moment(e.eventDate).format("ddd, MMM D • h:mm A")}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {links.length ? (
          <View>
            <SectionHeading title="Connect" />
            <View style={{ gap: 10 }}>
              {links.map(({ label, url, Icon }) => (
                <TouchableOpacity
                  key={label}
                  onPress={() => Linking.openURL(url)}
                  style={[styles.event, { backgroundColor: colors.surface }]}
                >
                  <Icon size={18} color={colors.primary} />
                  <Text
                    style={{
                      color: colors.textPrimary,
                      fontWeight: "700",
                      fontSize: 14,
                    }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  hero: { width: "100%", height: 190, borderRadius: 18 },
  type: { fontSize: 11, fontWeight: "800", letterSpacing: 0.6 },
  name: { fontSize: 24, fontWeight: "800", marginTop: 4 },
  meta: { fontSize: 13, marginTop: 4 },
  body: { fontSize: 14, lineHeight: 21 },
  note: { padding: 14, borderRadius: 14, alignItems: "center" },
  btn: {
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 24,
    alignItems: "center",
    marginTop: 14,
  },
  btnText: { color: "#FFFFFF", fontWeight: "800" },
  person: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  avatarFallback: { alignItems: "center", justifyContent: "center" },
  event: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
  },
});
