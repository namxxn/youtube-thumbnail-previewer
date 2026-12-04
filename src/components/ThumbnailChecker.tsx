import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { CheckResult, CheckStatus } from '../checkThumbnail';
import { checkThumbnail } from '../checkThumbnail';
import type { ThumbnailFormat } from '../thumbnailSpecs';
import { THUMBNAIL_SPECS } from '../thumbnailSpecs';
import { useObjectUrl } from '../useObjectUrl';

// Card widths in this site's 1440px desktop feed: (1440 - 72 rail - 48 padding
// - 3 x 16 gaps) / 4 columns = 318px, and the Shorts shelf cards are 210px.
const FEED_CARD_WIDTH: Record<ThumbnailFormat, number> = { video: 318, short: 210 };

const STATUS_STYLES: Record<CheckStatus, { label: string; className: string }> = {
  pass: { label: 'Pass', className: 'bg-emerald-100 text-emerald-800' },
  warn: { label: 'Check', className: 'bg-amber-100 text-amber-800' },
  fail: { label: 'Fail', className: 'bg-red-100 text-red-800' },
};

export function ThumbnailChecker() {
  const [format, setFormat] = useState<ThumbnailFormat>('video');
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [readError, setReadError] = useState(false);
  const url = useObjectUrl(file);

  useEffect(() => {
    setDimensions(null);
    setReadError(false);
    if (!url) {
      return;
    }
    let cancelled = false;
    const image = new Image();
    image.onload = () => {
      if (!cancelled) {
        setDimensions({ width: image.naturalWidth, height: image.naturalHeight });
      }
    };
    image.onerror = () => {
      if (!cancelled) {
        setReadError(true);
      }
    };
    image.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);

  const results: CheckResult[] =
    file && dimensions
      ? checkThumbnail({ ...dimensions, bytes: file.size, type: file.type }, format)
      : [];
  const spec = THUMBNAIL_SPECS[format];

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg bg-neutral-100 p-1" role="group" aria-label="Format">
          {(['video', 'short'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFormat(option)}
              aria-pressed={format === option}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                format === option ? 'bg-neutral-900 text-white' : 'text-neutral-700'
              }`}
            >
              {option === 'video' ? 'Video (16:9)' : 'Short (9:16)'}
            </button>
          ))}
        </div>
        <label className="text-sm text-neutral-600">
          <span className="sr-only">Thumbnail image</span>
          <input
            type="file"
            accept="image/*"
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              setFile(event.target.files?.[0] ?? null)
            }
            className="block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-900 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-neutral-700"
          />
        </label>
      </div>
      <p className="mt-3 text-xs text-neutral-500">
        The image is checked in your browser and never uploaded.
      </p>

      {readError && (
        <p className="mt-4 text-sm text-red-700">This file couldn't be read as an image.</p>
      )}

      {results.length > 0 && url && (
        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_auto]">
          <ul className="space-y-2">
            {results.map((result) => (
              <li key={result.id} className="flex items-start gap-3 text-sm">
                <span
                  className={`mt-0.5 w-12 shrink-0 rounded px-1.5 py-0.5 text-center text-xs font-semibold ${STATUS_STYLES[result.status].className}`}
                >
                  {STATUS_STYLES[result.status].label}
                </span>
                <span>{result.message}</span>
              </li>
            ))}
          </ul>
          <figure>
            <div
              className="overflow-hidden rounded-xl bg-neutral-800"
              style={{
                width: FEED_CARD_WIDTH[format],
                aspectRatio: spec.aspectLabel.replace(':', ' / '),
              }}
            >
              <img
                src={url}
                alt="Your thumbnail at feed size"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-2 max-w-[318px] text-xs text-neutral-500">
              {FEED_CARD_WIDTH[format]}px wide: the size of a{' '}
              {format === 'video' ? 'video card' : 'Shorts card'} in our 1440px desktop feed.
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
