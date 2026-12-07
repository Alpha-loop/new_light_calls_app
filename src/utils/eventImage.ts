const IMG_EXT = /\.(png|jpe?g|webp|gif|bmp|avif|heic)(\?.*)?$/i;

const clean = (v: any): string | null => {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (!t || t.toLowerCase() === "null" || t === "undefined") return null;

  // Protocol-relative URLs ("//host/path") are valid web URLs too.
  const url = t.startsWith("//") ? `https:${t}` : t;

  return /^https?:\/\//i.test(url) ? encodeURI(decodeURI(url)) : null;
};

const PREFERRED = [
  "primaryImageUrl",
  "flierUrl",
  "flyerUrl",
  "flierImageUrl",
  "flyerImageUrl",
  "eventFlierUrl",
  "eventFlyerUrl",
  "imageUrl",
  "bannerUrl",
  "mediaUrl",
  "pictureUrl",
  "photoUrl",
];

const NAME_LOOKS_LIKE_IMAGE =
  /image|img|flier|flyer|banner|poster|photo|picture|media|thumbnail|cover/i;

function findInValue(value: any, depth = 0): string | null {
  if (value == null || depth > 2) return null;

  const direct = clean(value);
  if (direct) return direct;

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findInValue(item, depth + 1);
      if (found) return found;
    }
    return null;
  }

  if (typeof value === "object") {
    for (const key of Object.keys(value)) {
      if (/url|uri|path|src|image|photo|picture|flier|flyer/i.test(key)) {
        const found = findInValue(value[key], depth + 1);
        if (found) return found;
      }
    }
  }

  return null;
}

/**
 * The event flier. Backend returns unset values as the string
 * "null", and the flier may sit in a different field than the
 * primary image (or inside an array/object), so try the likely names,
 * then any field whose name looks like an image, then any plain URL
 * ending in an image extension.
 */
export function getEventImage(event: any): string | null {
  for (const key of PREFERRED) {
    const v = clean(event?.[key]);
    if (v) return v;
  }

  const keys = Object.keys(event || {});

  for (const key of keys) {
    if (NAME_LOOKS_LIKE_IMAGE.test(key)) {
      const v = findInValue(event[key]);
      if (v) return v;
    }
  }

  for (const key of keys) {
    const v = clean(event[key]);
    if (v && IMG_EXT.test(v)) return v;
  }

  return null;
}
