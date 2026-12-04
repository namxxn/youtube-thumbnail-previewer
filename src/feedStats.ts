import type { FeedFile } from './feedTypes';

export const LONG_TITLE_CHARS = 70;

export interface FeedStats {
  videoCount: number;
  regionCount: number;
  fetchedAt: string;
  medianTitleLength: number;
  longTitleShare: number;
}

// Numbers quoted on the homepage, computed from the bundled feed snapshot at
// build time so they stay true whenever the feed is refreshed.
export function computeFeedStats(feed: FeedFile): FeedStats {
  const unique = new Map<string, number>();
  for (const videos of Object.values(feed.regions)) {
    for (const video of videos) {
      unique.set(video.id, [...video.title].length);
    }
  }
  const lengths = [...unique.values()].sort((a, b) => a - b);
  const count = lengths.length;
  const middle = Math.floor(count / 2);
  const median =
    count === 0 ? 0 : count % 2 ? lengths[middle] : (lengths[middle - 1] + lengths[middle]) / 2;
  const long = lengths.filter((length) => length > LONG_TITLE_CHARS).length;
  return {
    videoCount: count,
    regionCount: Object.keys(feed.regions).length,
    fetchedAt: feed.fetchedAt,
    medianTitleLength: median,
    longTitleShare: count === 0 ? 0 : long / count,
  };
}
