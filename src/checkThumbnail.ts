import type { ThumbnailFormat } from './thumbnailSpecs';
import { MAX_THUMBNAIL_BYTES, MAX_THUMBNAIL_LABEL, THUMBNAIL_SPECS } from './thumbnailSpecs';

export interface ImageFacts {
  width: number;
  height: number;
  bytes: number;
  /** MIME type as the browser reports it, e.g. image/png. */
  type: string;
}

export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface CheckResult {
  id: 'format' | 'size' | 'minimum' | 'aspect' | 'resolution';
  status: CheckStatus;
  message: string;
}

// Within 1% of the target ratio counts as a match (1280x720 and 1920x1080 are
// exact; phone exports are sometimes a pixel or two off).
const ASPECT_TOLERANCE = 0.01;

export function checkThumbnail(image: ImageFacts, format: ThumbnailFormat): CheckResult[] {
  const spec = THUMBNAIL_SPECS[format];
  const results: CheckResult[] = [];

  const isJpgOrPng = image.type === 'image/jpeg' || image.type === 'image/png';
  results.push({
    id: 'format',
    status: isJpgOrPng ? 'pass' : 'warn',
    message: isJpgOrPng
      ? `${image.type === 'image/png' ? 'PNG' : 'JPG'} file.`
      : `${image.type || 'Unknown'} file. YouTube names JPG and PNG; convert to one of those to be safe.`,
  });

  results.push({
    id: 'size',
    status: image.bytes <= MAX_THUMBNAIL_BYTES ? 'pass' : 'fail',
    message:
      image.bytes <= MAX_THUMBNAIL_BYTES
        ? `${formatBytes(image.bytes)}, under the ${MAX_THUMBNAIL_LABEL} limit.`
        : `${formatBytes(image.bytes)}, over the ${MAX_THUMBNAIL_LABEL} limit. Export at a lower quality.`,
  });

  const side = spec.minSideLabel === 'width' ? image.width : image.height;
  results.push({
    id: 'minimum',
    status: side >= spec.minSide ? 'pass' : 'fail',
    message:
      side >= spec.minSide
        ? `${capitalize(spec.minSideLabel)} is ${side}px, above the ${spec.minSide}px minimum.`
        : `${capitalize(spec.minSideLabel)} is ${side}px. YouTube's minimum is ${spec.minSide}px.`,
  });

  const ratio = image.width / image.height;
  const aspectMatches = Math.abs(ratio / spec.aspectRatio - 1) <= ASPECT_TOLERANCE;
  results.push({
    id: 'aspect',
    status: aspectMatches ? 'pass' : 'warn',
    message: aspectMatches
      ? `Aspect ratio is ${spec.aspectLabel}.`
      : `Aspect ratio is ${ratio.toFixed(2)}:1, not ${spec.aspectLabel}. Parts of the image will be cropped or padded in the feed.`,
  });

  const meets = (width: number, height: number) => image.width >= width && image.height >= height;
  const size = `${image.width}×${image.height}`;
  const recommended = `${spec.recommendedWidth}×${spec.recommendedHeight}`;
  results.push(
    meets(spec.recommendedWidth, spec.recommendedHeight)
      ? {
          id: 'resolution',
          status: 'pass',
          message: `${size}, at or above the recommended ${recommended}. Sharp on every screen, TVs included.`,
        }
      : meets(spec.commonWidth, spec.commonHeight)
        ? {
            id: 'resolution',
            status: 'pass',
            message: `${size}. Sharp on phones and computers. For large TVs YouTube recommends ${recommended}.`,
          }
        : {
            id: 'resolution',
            status: 'warn',
            message: `${size}. Accepted, but it may look soft. Aim for at least ${spec.commonWidth}×${spec.commonHeight}, or ${recommended} for TVs.`,
          },
  );

  return results;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
