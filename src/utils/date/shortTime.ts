import moment from "moment";

// Compact timestamp for comments: "now", "5m", "3h", "2d", then
// "Nov 17" (adding the year only when it isn't this year).
//
// The server sends comment dates as UTC without a "Z"
// ("2026-11-17T09:32:59.2267852"), which JavaScript would read as local
// time and be an hour off in Lagos — so a missing offset is treated as UTC.
export const shortTime = (value?: string | null): string => {
  if (!value) {
    return "";
  }

  const text = String(value).trim();

  const hasOffset = /(z|[+-]\d{2}:?\d{2})$/i.test(text);

  const parsed = moment.utc(
    /^\d{4}-\d{2}-\d{2}T/.test(text) && !hasOffset ? `${text}Z` : text,
    moment.ISO_8601,
    true
  );

  // Not a timestamp (already something like "2 days ago") — show as is.
  if (!parsed.isValid()) {
    return text;
  }

  const minutes = moment().diff(parsed, "minutes");

  if (minutes < 1) {
    return "now";
  }

  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days}d`;
  }

  const local = parsed.local();

  return local.year() === moment().year()
    ? local.format("MMM D")
    : local.format("MMM D, YYYY");
};
