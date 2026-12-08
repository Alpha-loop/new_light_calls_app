export const clean = (v?: string | null) => {
  const t = v?.trim();
  return !t || t.toLowerCase() === "null" ? "" : t;
};

export const scheduleText = (g: {
  meetingDays?: string | null;
  meetingFrequency?: string | null;
  meetingLocation?: string | null;
}) =>
  [g.meetingFrequency, g.meetingDays, g.meetingLocation]
    .map(clean)
    .filter(Boolean)
    .join(" • ");

/** Checks membership against the authenticated person's actual personId. */
export const isMyGroup = (
  g: {
    peopleInGroups?: Array<{ personId?: string | null }> | null;
  },
  personId?: string | null
) => {
  const currentPersonId = clean(personId).toLowerCase();
  if (!currentPersonId) return false;

  return (
    g.peopleInGroups?.some(
      member => clean(member.personId).toLowerCase() === currentPersonId
    ) ?? false
  );
};
