// YouTube's published custom-thumbnail specs. Source and the date we last
// checked it are shown on the page; update both together.
export const SPEC_SOURCE_URL = 'https://support.google.com/youtube/answer/72431?hl=en';
export const SPEC_CHECKED_ON = '2026-12-04';
// YouTube's October 2025 post announcing the 2 MB -> 50 MB limit for 4K thumbnails on TVs.
export const TV_ANNOUNCEMENT_URL =
  'https://blog.youtube/news-and-events/new-features-to-help-creators/';

export type ThumbnailFormat = 'video' | 'short';

export interface ThumbnailSpec {
  label: string;
  recommendedWidth: number;
  recommendedHeight: number;
  /** Width:height, e.g. 16 / 9. */
  aspectRatio: number;
  aspectLabel: string;
  /** Long-standing size that looks sharp everywhere except large TVs. */
  commonWidth: number;
  commonHeight: number;
  /** Minimum length of the constrained side: width for videos, height for Shorts. */
  minSide: number;
  minSideLabel: 'width' | 'height';
}

export const THUMBNAIL_SPECS: Record<ThumbnailFormat, ThumbnailSpec> = {
  video: {
    label: 'Video',
    recommendedWidth: 3840,
    recommendedHeight: 2160,
    aspectRatio: 16 / 9,
    aspectLabel: '16:9',
    commonWidth: 1280,
    commonHeight: 720,
    minSide: 640,
    minSideLabel: 'width',
  },
  short: {
    label: 'Short',
    recommendedWidth: 2160,
    recommendedHeight: 3840,
    aspectRatio: 9 / 16,
    aspectLabel: '9:16',
    commonWidth: 720,
    commonHeight: 1280,
    minSide: 640,
    minSideLabel: 'height',
  },
};

/** Upload limit from YouTube Studio on desktop, for videos and Shorts alike. */
export const MAX_THUMBNAIL_BYTES = 50 * 1024 * 1024;
export const MAX_THUMBNAIL_LABEL = '50 MB';
