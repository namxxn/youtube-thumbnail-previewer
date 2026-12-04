import { describe, expect, it } from 'vitest';
import { checkThumbnail } from './checkThumbnail';

const statusOf = (results: ReturnType<typeof checkThumbnail>, id: string) =>
  results.find((result) => result.id === id)?.status;

describe('checkThumbnail', () => {
  it('passes a 3840x2160 PNG video thumbnail', () => {
    const results = checkThumbnail(
      { width: 3840, height: 2160, bytes: 4_000_000, type: 'image/png' },
      'video',
    );
    expect(results.every((result) => result.status === 'pass')).toBe(true);
  });

  it('passes 1280x720 and notes the TV recommendation', () => {
    const results = checkThumbnail(
      { width: 1280, height: 720, bytes: 300_000, type: 'image/jpeg' },
      'video',
    );
    expect(statusOf(results, 'minimum')).toBe('pass');
    expect(statusOf(results, 'aspect')).toBe('pass');
    expect(statusOf(results, 'resolution')).toBe('pass');
  });

  it('warns below 1280x720', () => {
    const results = checkThumbnail(
      { width: 960, height: 540, bytes: 100_000, type: 'image/jpeg' },
      'video',
    );
    expect(statusOf(results, 'minimum')).toBe('pass');
    expect(statusOf(results, 'resolution')).toBe('warn');
  });

  it('fails a video thumbnail narrower than 640px', () => {
    const results = checkThumbnail(
      { width: 480, height: 270, bytes: 50_000, type: 'image/jpeg' },
      'video',
    );
    expect(statusOf(results, 'minimum')).toBe('fail');
  });

  it('checks Shorts against height and 9:16', () => {
    const tall = checkThumbnail(
      { width: 1080, height: 1920, bytes: 900_000, type: 'image/jpeg' },
      'short',
    );
    expect(statusOf(tall, 'minimum')).toBe('pass');
    expect(statusOf(tall, 'aspect')).toBe('pass');

    const wide = checkThumbnail(
      { width: 1920, height: 1080, bytes: 900_000, type: 'image/jpeg' },
      'short',
    );
    expect(statusOf(wide, 'aspect')).toBe('warn');
  });

  it('fails files over 50 MB and warns on formats other than JPG/PNG', () => {
    const results = checkThumbnail(
      { width: 3840, height: 2160, bytes: 60 * 1024 * 1024, type: 'image/webp' },
      'video',
    );
    expect(statusOf(results, 'size')).toBe('fail');
    expect(statusOf(results, 'format')).toBe('warn');
  });
});
