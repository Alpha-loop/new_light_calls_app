// Home shows the devotional for today only. The backend's date field
// isn't consistent (an ISO timestamp on some payloads, a relative
// string like "3 hours ago" on others), so both are understood here.

const DATE_FIELDS = [
  "devotionalDate",
  "postDate",
  "datePosted",
  "dateCreated",
  "createdAt",
  "date",
];

const UNIT_MS: Record<string, number> = {
  second: 1000,
  minute: 60_000,
  hour: 3_600_000,
  day: 86_400_000,
  week: 7 * 86_400_000,
  month: 30 * 86_400_000,
  year: 365 * 86_400_000,
};

/** Local calendar date, e.g. "2026-12-15". */
export const localDateKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const parseDate = (raw: any): Date | null => {
  if (!raw) return null;

  if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;

  const text = String(raw).trim();

  // ISO 8601 ("2026-12-15", "2026-12-15T07:00:00", with or without zone)
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
    const d = new Date(text);
    return isNaN(d.getTime()) ? null : d;
  }

  const lower = text.toLowerCase();

  if (lower === "today" || lower === "just now") return new Date();
  if (lower === "yesterday") return new Date(Date.now() - 86_400_000);
  if (lower === "tomorrow") return new Date(Date.now() + 86_400_000);

  const WORDS: Record<string, number> = {
    a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5,
    six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  };

  // "in 2 days", "in a week" — scheduled for later
  const ahead = lower.match(
    /^in\s+(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten)\s+(second|minute|hour|day|week|month|year)s?$/
  );

  if (ahead) {
    const n = /^\d+$/.test(ahead[1]) ? parseInt(ahead[1], 10) : WORDS[ahead[1]];
    return new Date(Date.now() + n * UNIT_MS[ahead[2]]);
  }

  // "3 hours ago", "a day ago", "one year ago"
  const m = lower.match(
    /^(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/
  );

  if (m) {
    const words: Record<string, number> = {
      a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5,
      six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    };

    const n = /^\d+$/.test(m[1]) ? parseInt(m[1], 10) : words[m[1]];

    return new Date(Date.now() - n * UNIT_MS[m[2]]);
  }

  return null;
};

/** The date of a devotional, if any field gives one. */
export const devotionalDateOf = (item: any): Date | null => {
  for (const key of DATE_FIELDS) {
    const d = parseDate(item?.[key]);
    if (d) return d;
  }

  return null;
};

/**
 * true  -> dated today
 * false -> dated another day
 * null  -> no usable date on it
 */
export const isDevotionalToday = (item: any): boolean | null => {
  const d = devotionalDateOf(item);

  if (!d) return null;

  return localDateKey(d) === localDateKey();
};


export type DevotionalTiming = "today" | "upcoming" | "past" | null;

/** Where a devotional sits relative to today (null: no usable date). */
export const devotionalTiming = (item: any): DevotionalTiming => {
  const d = devotionalDateOf(item);

  if (!d) return null;

  const key = localDateKey(d);
  const today = localDateKey();

  return key === today ? "today" : key > today ? "upcoming" : "past";
};