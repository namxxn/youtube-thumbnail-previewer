import { useEffect, useRef, useState } from 'react';

interface YouTubeThumbnailProps {
  videoId: string;
  // Shorts have a true 9:16 frame at oardefault (720x1280); hqdefault is a 4:3 letterbox.
  vertical?: boolean;
}

export function YouTubeThumbnail({ videoId, vertical = false }: YouTubeThumbnailProps) {
  // hqdefault exists for every video (maxresdefault 404s for many, and relying on
  // an onError fallback proved unreliable). object-cover crops its 4:3 letterbox
  // down to the card's aspect; mqdefault is a last-resort if hqdefault ever fails.
  const hq = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const portrait = `https://i.ytimg.com/vi/${videoId}/oardefault.jpg`;
  const [src, setSrc] = useState(vertical ? portrait : hq);
  const fallback = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
  const imgRef = useRef<HTMLImageElement>(null);

  const handleLoad = (image: HTMLImageElement) => {
    // A missing oardefault still answers with an image (a 120x90 grey
    // placeholder, so onError never fires); anything not portrait is a miss.
    if (src === portrait && image.naturalWidth >= image.naturalHeight) {
      setSrc(hq);
    }
  };
  const handleError = () => {
    if (src !== fallback) {
      setSrc(fallback);
    }
  };

  // The page is server-rendered, so the image can finish loading (or fail)
  // before React hydrates and attaches onLoad/onError. Check once on mount.
  useEffect(() => {
    const image = imgRef.current;
    if (!image?.complete) {
      return;
    }
    if (image.naturalWidth === 0) {
      handleError();
    } else {
      handleLoad(image);
    }
    // Only the first render can miss the events; later src changes fire them normally.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <img
      ref={imgRef}
      src={src}
      alt=""
      // Not lazy: the desktop preview is CSS-transform-scaled, and native lazy
      // loading measures the pre-scale position, leaving on-screen cards blank.
      width={480}
      height={360}
      // crossOrigin lets the loaded image be painted into the capture canvas
      // without tainting it; ytimg serves Access-Control-Allow-Origin: *.
      crossOrigin="anonymous"
      referrerPolicy="no-referrer"
      onLoad={(event) => handleLoad(event.currentTarget)}
      onError={handleError}
      className="h-full w-full object-cover"
    />
  );
}
