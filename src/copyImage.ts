import { toBlob } from 'html-to-image';

export type CopyImageResult = 'copied' | 'downloaded';

interface CopyImageOptions {
  backgroundColor: string;
  fileName: string;
  /** Crop the capture to this many CSS px from the top, like a browser viewport. */
  maxHeight?: number;
}

export async function copyPreviewImage(
  node: HTMLElement,
  { backgroundColor, fileName, maxHeight }: CopyImageOptions,
): Promise<CopyImageResult> {
  const blobPromise = renderBlob(node, backgroundColor, maxHeight);

  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      // Promise form first: it keeps Safari's user-gesture activation alive
      // across the async render.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
      return 'copied';
    } catch {
      try {
        // Some browsers reject the promise form; retry with the resolved blob.
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': await blobPromise })]);
        return 'copied';
      } catch {
        // Clipboard image write is unsupported or blocked; fall back to a download.
      }
    }
  }

  downloadBlob(await blobPromise, fileName);
  return 'downloaded';
}

// Safari/WebKit leaves cross-origin images out of the first html-to-image
// pass(es); re-running the render warms its cache so every thumbnail is included.
const IS_WEBKIT =
  typeof navigator !== 'undefined' && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

// Mid-grey 1x1 PNG drawn in place of any thumbnail that fails to load (for
// example a deleted video whose ytimg URL now 404s). Without it html-to-image
// rejects the whole render on a single broken image.
const IMAGE_PLACEHOLDER =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

async function renderBlob(
  node: HTMLElement,
  backgroundColor: string,
  maxHeight?: number,
): Promise<Blob> {
  await document.fonts.ready;
  const height = maxHeight ? Math.min(maxHeight, node.offsetHeight) : node.offsetHeight;
  // The frame is CSS-scaled on screen, so convert the crop line to screen px.
  const frameRect = node.getBoundingClientRect();
  const cropBottom = frameRect.top + height * (frameRect.height / node.offsetHeight);
  const options = {
    // Capture at natural size: strip the fit-to-viewport transform (applied to
    // the clone only) and render against the theme background at 2x for sharpness.
    width: node.offsetWidth,
    height,
    pixelRatio: 2,
    backgroundColor,
    // transform:none renders the clone unscaled; margin:0 guards against auto
    // margins resolving to pixel offsets that would shift the capture.
    // overflow:hidden clips everything below the crop height.
    style: { transform: 'none', margin: '0', overflow: 'hidden' },
    imagePlaceholder: IMAGE_PLACEHOLDER,
    // Skip images below the crop: they would be fetched and embedded for
    // nothing, and each one is another chance for the render to fail.
    filter: (child: HTMLElement) =>
      !(child instanceof HTMLImageElement) || child.getBoundingClientRect().top < cropBottom,
  };
  let blob: Blob | null = null;
  for (let pass = 0; pass < (IS_WEBKIT ? 3 : 1); pass += 1) {
    blob = await toBlob(node, options);
  }
  if (!blob) {
    throw new Error('Could not render the preview image');
  }
  return blob;
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
