export interface GalleryEventSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  sessionCount: number;
  photoCount: number;
  heroThumbUrl: string | null;
  heroLargeUrl: string | null;
  heroOgUrl: string | null;
  edition?: {
    year: number;
    editionNumber: string;
    themeEnglish?: string;
    dates?: string;
    venue?: string;
  } | null;
}

export interface GallerySessionSummary {
  id: string;
  slug: string;
  name: string;
  driveName: string;
  photoCount: number;
  sortOrder: number;
  coverDriveFileId: string | null;
  coverThumbUrl: string | null;
  coverOgUrl: string | null;
}

export interface GalleryDaySummary {
  id: string;
  slug: string;
  name: string;
  driveName: string;
  sortOrder: number;
  photoCount: number;
  coverThumbUrl: string | null;
  coverOgUrl: string | null;
  sessions: GallerySessionSummary[];
}

export interface GalleryEventStructure {
  event: {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    totalPhotos: number;
    totalSessions: number;
    defaultDaySlug: string | null;
    heroThumbUrl: string | null;
    heroLargeUrl: string | null;
    heroOgUrl: string | null;
    edition?: {
      year: number;
      editionNumber: string;
      themeEnglish: string;
      dates: string;
      venue: string;
    } | null;
  };
  days: GalleryDaySummary[];
}

export interface GalleryMediaItem {
  driveFileId: string;
  fileName: string;
  thumbUrl: string;
  largeUrl: string;
  ogUrl: string;
  width: number;
  height: number;
  capturedAt: string | null;
  driveModifiedAt: string | null;
  altText: string;
}

export interface GallerySinglePhoto extends GalleryMediaItem {
  index: number;
  total: number;
  prevDriveFileId: string | null;
  nextDriveFileId: string | null;
  event: { id: string; slug: string; title: string };
  day: { slug: string; name: string };
  category: { slug: string; name: string };
}

export interface GallerySessionMediaResponse {
  event: { id: string; slug: string; title: string };
  day: { id: string; slug: string; name: string };
  category: {
    id: string;
    slug: string;
    name: string;
    coverOgUrl: string | null;
    coverThumbUrl: string | null;
  };
  items: GalleryMediaItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}
