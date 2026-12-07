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

const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

const norm = (v?: string | null) =>
  clean(v).toLowerCase().replace(/\s+/g, " ");

/** Splits the profile's "Church Group" text into individual unit names. */
export const parseMyGroupNames = (churchGroup?: string | null): string[] =>
  clean(churchGroup)
    .split(/[,;\n|/]+/)
    .map(norm)
    .filter(Boolean);

/**
 * A member's units. Two signals, because neither is guaranteed:
 *  - personInGroupID on the group (set when the backend knows who is asking)
 *  - the group's name appearing in the member's profile "Church Group"
 *    (how the web app records the unit they have been mapped to)
 */
export const isMyGroup = (
  g: { name?: string | null; personInGroupID?: string | null },
  myNames: string[] = []
) => {
  const id = clean(g.personInGroupID);
  if (id && id !== EMPTY_GUID) return true;

  const n = norm(g.name);
  return !!n && myNames.some(m => m === n || m.includes(n) || n.includes(m));
};
