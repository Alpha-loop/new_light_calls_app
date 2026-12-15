import { useCallback, useEffect, useState } from "react";

import { getSermonById } from "../services/media.service";

import {
  SermonDetail,
  SermonMediaFile,
  SermonMediaKind,
} from "../types/media.types";

import { useChurchStore } from "@/store/churchStore";

const text = (v: any): string => {
  const t = typeof v === "string" ? v.trim() : "";
  return t && t.toLowerCase() !== "null" ? t : "";
};

const kindOf = (contentType: string, url: string): SermonMediaKind => {
  const t = contentType.toLowerCase();
  const u = url.toLowerCase().split("?")[0];

  if (t.startsWith("image/") || /\.(jpe?g|png|gif|webp|heic)$/.test(u))
    return "image";
  if (t.startsWith("video/") || /\.(mp4|mov|m4v|webm)$/.test(u))
    return "video";
  if (t.startsWith("audio/") || /\.(mp3|m4a|aac|wav|ogg)$/.test(u))
    return "audio";

  return "file";
};

const urlOf = (m: any): string =>
  text(m?.url) ||
  text(m?.mediaUrl) ||
  text(m?.fileUrl) ||
  text(m?.blobUrl) ||
  text(m?.filePath) ||
  text(m?.path) ||
  text(m?.defaultMediaUrl) ||
  text(m?.primaryMediaUrl);

const toMedia = (m: any, index: number): SermonMediaFile | null => {
  const url = urlOf(m);
  if (!url) return null;

  const contentType =
    text(m?.contentType) ||
    text(m?.mediaContentType) ||
    text(m?.mimeType) ||
    text(m?.mediaType) ||
    text(m?.primaryMediaContentType);

  return {
    id: text(m?.id) || text(m?.mediaId) || `${index}`,
    url,
    kind: kindOf(contentType, url),
    title: text(m?.title) || text(m?.name) || text(m?.fileName) || undefined,
  };
};

/**
 * The detail answer isn't fully documented, so the media list is
 * found by shape: any array on the sermon whose entries carry a file
 * URL. If there is none, the primary media of the sermon is used.
 */
const normalize = (o: any, fallbackId: string): SermonDetail => {
  let media: SermonMediaFile[] = [];

  for (const value of Object.values(o || {})) {
    if (Array.isArray(value) && value.length && typeof value[0] === "object") {
      const found = value
        .map((m, i) => toMedia(m, i))
        .filter(Boolean) as SermonMediaFile[];

      if (found.length) {
        media = found;
        break;
      }
    }
  }

  if (!media.length) {
    const single = toMedia(o, 0);
    if (single) media = [single];
  }

  const tags: string[] = Array.isArray(o?.tags)
    ? o.tags
        .map((t: any) => (typeof t === "string" ? t : t?.name))
        .map(text)
        .filter(Boolean)
    : typeof o?.tags === "string"
    ? o.tags.split(",").map(text).filter(Boolean)
    : [];

  return {
    id: text(o?.id) || fallbackId,
    title: text(o?.title) || "Untitled sermon",
    description: text(o?.description),
    scriptureReference: text(o?.scriptureReference),
    sermonDate: text(o?.sermonDate) || null,
    tags,
    media,
  };
};

export default function useSermonDetails(id: string | undefined) {
  const tenantId = useChurchStore(s => s.tenantId);

  const [sermon, setSermon] = useState<SermonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!id || !tenantId) return;

    try {
      setLoading(true);
      setError("");

      const res = await getSermonById(id, tenantId);

      console.log("SERMON DETAIL RAW:", JSON.stringify(res)?.slice(0, 1500));

      const o = res?.object ?? res?.data ?? res;

      if (!o || typeof o !== "object") {
        setError("This sermon couldn't be found.");
        return;
      }

      setSermon(normalize(o, id));
    } catch (e: any) {
      console.log("SERMON DETAIL ERROR:", e?.response?.status, e?.response?.data ?? e?.message);
      setError("Couldn't load this sermon. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [id, tenantId]);

  useEffect(() => {
    load();
  }, [load]);

  return { sermon, loading, error, reload: load };
}