import { describe, expect, it } from 'vitest';
import { computeFeedStats } from './feedStats';
import type { FeedVideo } from './feedTypes';

const video = (id: string, title: string): FeedVideo => ({
  id,
  title,
  channelName: 'c',
  channelHandle: '',
  avatarUrl: '',
  viewCount: 1,
  publishedAt: '2026-01-01T00:00:00Z',
  durationSeconds: 60,
  categoryId: '0',
});

describe('computeFeedStats', () => {
  it('counts each video once across regions', () => {
    const stats = computeFeedStats({
      fetchedAt: '2026-12-04T00:00:00Z',
      regions: {
        US: [video('a', 'x'.repeat(10)), video('b', 'x'.repeat(80))],
        GB: [video('a', 'x'.repeat(10)), video('c', 'x'.repeat(40))],
      },
    });
    expect(stats.videoCount).toBe(3);
    expect(stats.regionCount).toBe(2);
    expect(stats.medianTitleLength).toBe(40);
    expect(stats.longTitleShare).toBeCloseTo(1 / 3);
  });

  it('handles an empty feed', () => {
    const stats = computeFeedStats({ fetchedAt: '', regions: {} });
    expect(stats.videoCount).toBe(0);
    expect(stats.longTitleShare).toBe(0);
  });
});
