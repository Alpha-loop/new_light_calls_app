import { EventItem } from "../types/event.types";

const time = (iso?: string | null) => {
  if (!iso) return null;

  const t = new Date(iso).getTime();

  return isNaN(t) ? null : t;
};

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/**
 * Keeps events that haven't finished yet, soonest first.
 *  - with an end date: kept until that time passes
 *  - without one: kept through the day it starts
 *  - with no usable start date at all: kept, listed last
 */
export const upcomingOnly = (events: EventItem[]): EventItem[] => {
  const now = Date.now();
  const today = startOfToday();

  return events
    .filter(e => {
      const start = time(e.startDate);
      const end = time(e.endDate);

      if (end != null) return end >= now;
      if (start != null) return start >= today;

      return true;
    })
    .sort((a, b) => {
      const sa = time(a.startDate);
      const sb = time(b.startDate);

      if (sa == null && sb == null) return 0;
      if (sa == null) return 1;
      if (sb == null) return -1;

      return sa - sb;
    });
};