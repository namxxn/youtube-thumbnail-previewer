import type { RefObject } from 'react';
import type { Video } from '../types';
import type { Theme } from '../theme';
import { THEMES, themeStyle } from '../theme';
import { CHIP_LABELS } from '../feedConstants';
import { useFitScale } from '../useFitScale';
import { VideoCard } from './VideoCard';
import { ShortsShelf } from './ShortsShelf';
import { DesktopTopBar } from './DesktopTopBar';
import { HistoryIcon, HomeIcon, LibraryIcon, ShortsIcon, SubscriptionsIcon } from './icons';

// 1440px signed-out layout with the rail collapsed to 72px. At this width
// YouTube shows 4 columns; a 5th column only appears at viewport >= 1600.
const DESKTOP_WIDTH = 1440;
// What a viewer sees without scrolling on a 1440x900 laptop screen; the
// copied image is cropped to this so it matches a real first glance.
export const DESKTOP_VIEWPORT_HEIGHT = 900;
const CARDS_BEFORE_SHORTS = 8; // Two full rows of four before the Shorts shelf.
const SHORT_CARD_WIDTH = 210;

const RAIL_ITEMS = [
  { label: 'Home', Icon: HomeIcon },
  { label: 'Shorts', Icon: ShortsIcon },
  { label: 'Subscriptions', Icon: SubscriptionsIcon },
  { label: 'Library', Icon: LibraryIcon },
  { label: 'History', Icon: HistoryIcon },
];

interface DesktopPreviewProps {
  userVideo: Video;
  videos: Video[];
  shorts: Video[];
  position: number;
  theme: Theme;
  frameRef: RefObject<HTMLDivElement | null>;
}

export function DesktopPreview({
  userVideo,
  videos,
  shorts,
  position,
  theme,
  frameRef,
}: DesktopPreviewProps) {
  const { containerRef, scale, height } = useFitScale(DESKTOP_WIDTH, frameRef);
  const tokens = THEMES[theme];

  const gridVideos = [...videos];
  gridVideos.splice(Math.min(Math.max(position - 1, 0), gridVideos.length), 0, userVideo);
  const firstRows = gridVideos.slice(0, CARDS_BEFORE_SHORTS);
  const restRows = gridVideos.slice(CARDS_BEFORE_SHORTS);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      {/* Hidden until measured: server-rendered HTML can't know the container
          width, so showing the frame unscaled would flash it at full size. */}
      <div style={{ height, visibility: height === undefined ? 'hidden' : undefined }}>
        <div
          ref={frameRef}
          className="origin-top-left bg-[var(--yt-bg)] text-[var(--yt-text)] shadow-sm ring-1 ring-black/10"
          style={{ width: DESKTOP_WIDTH, transform: `scale(${scale})`, ...themeStyle(theme) }}
        >
          <DesktopTopBar theme={theme} />

          <div className="flex">
            <nav className="flex w-[72px] shrink-0 flex-col items-center gap-5 py-4">
              {RAIL_ITEMS.map(({ label, Icon }) => (
                <div key={label} className="flex w-full flex-col items-center gap-1.5">
                  <Icon className="h-6 w-6" />
                  <span className="text-[10px]">{label}</span>
                </div>
              ))}
            </nav>

            <main className="min-w-0 flex-1 px-6 pb-10">
              {/* Chips: 32px tall, 12px horizontal padding, 8px radius. */}
              <div className="flex gap-3 overflow-x-auto py-3 [scrollbar-width:none]">
                {CHIP_LABELS.map((chip, index) => (
                  <span
                    key={chip}
                    className="flex h-8 items-center whitespace-nowrap rounded-lg px-3 text-[14px] font-medium"
                    style={
                      index === 0
                        ? { backgroundColor: tokens.text, color: tokens.bg }
                        : { backgroundColor: tokens.chip, color: tokens.text }
                    }
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-x-4 gap-y-10 pt-2">
                {firstRows.map((video) => (
                  <VideoCard key={video.id} video={video} variant="desktop" />
                ))}
                {shorts.length > 0 && (
                  <div className="col-span-4">
                    <ShortsShelf shorts={shorts} cardWidth={SHORT_CARD_WIDTH} variant="desktop" />
                  </div>
                )}
                {restRows.map((video) => (
                  <VideoCard key={video.id} video={video} variant="desktop" />
                ))}
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
