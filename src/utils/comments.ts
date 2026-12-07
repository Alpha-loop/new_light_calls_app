const clean = (v: any): string => {
  if (v === null || v === undefined) return "";
  const t = String(v).trim();
  return t === "null" || t === "undefined" ? "" : t;
};

export interface NormalizedComment {
  commentId?: string;
  commenterName: string;
  photo?: string;
  commentDate?: string;
  commentMessage: string;
}

/**
 * Comments come back from the API in more than one shape: a freshly
 * posted comment carries `personBasicInfoDTO`, while comments embedded
 * in a feed item may carry flat `commenterName` / `commenterPicture`,
 * a `person` object, or only first/last name fields. Reading just one
 * shape made names vanish (and show "?") the next time a post opened.
 */
export function normalizeComment(raw: any): NormalizedComment {
  const person =
    raw?.personBasicInfoDTO ||
    raw?.person ||
    raw?.commenter ||
    raw?.user ||
    null;

  const joined = (o: any) =>
    [clean(o?.firstName), clean(o?.lastName)]
      .filter(Boolean)
      .join(" ");

  const name =
    clean(raw?.commenterName) ||
    clean(raw?.commentorName) ||
    clean(raw?.fullName) ||
    clean(raw?.name) ||
    joined(person) ||
    clean(person?.fullName) ||
    clean(person?.name) ||
    joined(raw) ||
    clean(raw?.userName) ||
    "Member";

  const photo =
    clean(raw?.photo) ||
    clean(raw?.commenterPicture) ||
    clean(raw?.commenterPhoto) ||
    clean(raw?.pictureUrl) ||
    clean(person?.photo) ||
    clean(person?.pictureUrl) ||
    clean(person?.photoUrl) ||
    "";

  return {
    commentId: raw?.commentId ?? raw?.id,
    commenterName: name,
    photo: photo || undefined,
    commentDate: clean(raw?.commentDate) || clean(raw?.date) || undefined,
    commentMessage: stripMsg(raw?.commentMessage ?? raw?.message ?? raw?.comment),
  };
}

const stripMsg = (v: any) => clean(v);

export const normalizeComments = (list: any): NormalizedComment[] =>
  Array.isArray(list) ? list.map(normalizeComment) : [];

import dayjs from "dayjs";

import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

/** "2026-11-17T16:12:20.83Z" -> "just now" / "5 min ago" / "Nov 17, 2026". */
export function formatCommentDate(value?: string): string {
  if (!value) return "";
  const d = dayjs(value);
  if (!d.isValid()) return "";
  return dayjs().diff(d, "day") < 7 ? d.fromNow() : d.format("MMM D, YYYY");
}
