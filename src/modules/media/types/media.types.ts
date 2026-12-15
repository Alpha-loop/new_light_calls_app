export interface AudioMedia {
  id: string;

  name: string;

  description: string;

  mediaType: number;

  category: string;

  dateAdded: string;

  imagePath: string;

  filePath: string;

  public: boolean;

  viewCount: number;

  downloadCount: number;

  sortOrder?: number;

  price?: number;

  fileBlobName?: string;

  imageBlobName?: string;

  isFree: boolean;

  tenantID: string;

  isPushed: boolean;
}



export interface VideoMedia {
  videoId: string;

  title: string;

  description?: string;

  highThumbnailUrl: string;

  mediumThumbnailUrl?: string;

  thumbnailUrl?: string;

  publishedAt: string;

  likeCount?: number;

  viewCount?: number;

  typeMedia?: "video";
}

export type MediaItem =
  | AudioMedia
  | VideoMedia;

export interface SermonItem {
  id: string;

  title: string | null;

  speakerId: string | null;

  sermonDate: string | null;

  seriesId: string | null;

  isPublished: boolean;

  mediaCount: number;

  primaryMediaUrl?: string | null;

  defaultMediaUrl?: string | null;

  primaryMediaContentType?: string | null;

  primaryMediaId?: string | null;
}

export type SermonMediaKind = "image" | "video" | "audio" | "file";

export interface SermonMediaFile {
  id: string;

  url: string;

  kind: SermonMediaKind;

  title?: string;
}

export interface SermonDetail {
  id: string;

  title: string;

  description: string;

  scriptureReference: string;

  sermonDate: string | null;

  tags: string[];

  media: SermonMediaFile[];
}