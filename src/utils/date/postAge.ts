// How old a feed post is, in milliseconds — smaller = newer.
//
// The feeds return `date` as whatever the server wrote: sometimes a real
// timestamp, but mostly a ready-made relative string ("11 seconds ago",
// "16 days ago", "one year ago", "a month ago"). There is no other date
// field to sort on, so the relative text is turned back into an
// approximate age. Posts whose text can't be read get Infinity (they
// sink to the bottom, in their original order).
const UNIT_MS: Record<string, number> = {
  second: 1000,
  minute: 60 * 1000,
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
  year: 365 * 24 * 60 * 60 * 1000,
};

const WORD_NUMBERS: Record<string, number> = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
};

export const getPostAgeMs = (date: unknown, now = Date.now()): number => {
  if (date == null || date === "") {
    return Infinity;
  }

  if (date instanceof Date) {
    return Math.max(0, now - date.getTime());
  }

  if (typeof date === "number") {
    return Math.max(0, now - date);
  }

  const text = String(date).trim().toLowerCase();

  // A real timestamp (ISO 8601 and similar).
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
    const time = Date.parse(text);

    if (!Number.isNaN(time)) {
      return Math.max(0, now - time);
    }
  }

  if (
    text === "just now" ||
    text === "now" ||
    text === "a few seconds ago"
  ) {
    return 0;
  }

  if (text === "yesterday") {
    return UNIT_MS.day;
  }

  const match = text.match(
    /^(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/
  );

  if (match) {
    const count = /^\d+$/.test(match[1])
      ? parseInt(match[1], 10)
      : WORD_NUMBERS[match[1]];

    return count * UNIT_MS[match[2]];
  }

  return Infinity;
};

// Newest first. Array.sort is stable, so posts of the same age keep the
// order the server sent them in.
export const sortNewestFirst = <T extends { date?: unknown }>(
  items: T[]
): T[] => {
  const now = Date.now();

  return items
    .map((item, index) => ({
      item,
      index,
      age: getPostAgeMs(item.date, now),
    }))
    .sort((a, b) =>
      a.age === b.age
        ? a.index - b.index
        : a.age < b.age
        ? -1
        : 1
    )
    .map(entry => entry.item);
};
