import type { RefObject } from 'react';
import type { Video } from '../types';
import type { Theme } from '../theme';
import { THEMES, themeStyle } from '../theme';
import { useFitScale } from '../useFitScale';
import { formatViews } from '../format';
import { DesktopTopBar } from './DesktopTopBar';
import { Avatar, CompactVideoCard } from './VideoCard';
import { ShortsShelf } from './ShortsShelf';
import { ThumbnailImage } from './ThumbnailImage';
import { MoreIcon } from './icons';

// 1440px watch page: 24px outer padding, a 402px "Up next" column and a 24px
// gap leave the player 966px wide (543px tall at 16:9).
const DESKTOP_WIDTH = 1440;
const SIDEBAR_WIDTH = 402;
const CARDS_BEFORE_SHORTS = 4;
// Three Shorts fill the sidebar: 3 x 126px + 2 x 12px gaps = 402px.
const SHORT_CARD_WIDTH = 126;
const SIDEBAR_CHIPS = ['All', 'Related', 'Recently uploaded', 'Watched'];

interface SuggestedPreviewProps {
  userVideo: Video;
  videos: Video[];
  shorts: Video[];
  position: number;
  theme: Theme;
  frameRef: RefObject<HTMLDivElement | null>;
}

export function SuggestedPreview({
  userVideo,
  videos,
  shorts,
  position,
  theme,
  frameRef,
}: SuggestedPreviewProps) {
  const { containerRef, scale, height } = useFitScale(DESKTOP_WIDTH, frameRef);
  const tokens = THEMES[theme];

  // The first feed video plays in the player; the rest fill the sidebar.
  const [nowPlaying, ...rest] = videos;
  const upNext = [...rest];
  upNext.splice(Math.min(Math.max(position - 1, 0), upNext.length), 0, userVideo);
  const beforeShelf = upNext.slice(0, CARDS_BEFORE_SHORTS);
  const afterShelf = upNext.slice(CARDS_BEFORE_SHORTS);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <div style={{ height, visibility: height === undefined ? 'hidden' : undefined }}>
        <div
          ref={frameRef}
          className="origin-top-left bg-[var(--yt-bg)] text-[var(--yt-text)] shadow-sm ring-1 ring-black/10"
          style={{ width: DESKTOP_WIDTH, transform: `scale(${scale})`, ...themeStyle(theme) }}
        >
          <DesktopTopBar theme={theme} />

          <div className="flex gap-6 px-6 pt-6 pb-10">
            <section className="min-w-0 flex-1">
              {nowPlaying && <Player video={nowPlaying} theme={theme} />}
            </section>

            <aside className="flex shrink-0 flex-col gap-2" style={{ width: SIDEBAR_WIDTH }}>
              <div className="flex gap-2 overflow-hidden pb-2">
                {SIDEBAR_CHIPS.map((chip, index) => (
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
              {beforeShelf.map((video) => (
                <CompactVideoCard key={video.id} video={video} />
              ))}
              {shorts.length > 0 && (
                <ShortsShelf shorts={shorts} cardWidth={SHORT_CARD_WIDTH} variant="desktop" />
              )}
              {afterShelf.map((video) => (
                <CompactVideoCard key={video.id} video={video} />
              ))}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function Player({ video, theme }: { video: Video; theme: Theme }) {
  const tokens = THEMES[theme];
  return (
    <>
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
        <ThumbnailImage thumbnail={video.thumbnail} />
        {/* Paused-player chrome: scrubber with a red played segment. */}
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-3 pt-12 pb-3">
          <div className="h-[3px] w-full rounded-full bg-white/30">
            <div className="h-full w-[34%] rounded-full bg-[#ff0033]" />
          </div>
        </div>
      </div>
      <h1 className="mt-3 line-clamp-2 text-[20px] font-bold leading-[28px]">{video.title}</h1>
      <div className="mt-3 flex items-center gap-3">
        <Avatar video={video} size={40} />
        <div className="min-w-0">
          <p className="truncate text-[16px] font-medium leading-[22px]">{video.channelName}</p>
        </div>
        <span
          className="ml-3 flex h-9 items-center rounded-full px-4 text-[14px] font-medium"
          style={{ backgroundColor: tokens.text, color: tokens.bg }}
        >
          Subscribe
        </span>
        <div className="ml-auto flex items-center gap-2">
          {['Like', 'Share', 'Save'].map((label) => (
            <span
              key={label}
              className="flex h-9 items-center rounded-full px-4 text-[14px] font-medium"
              style={{ backgroundColor: tokens.chip }}
            >
              {label}
            </span>
          ))}
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ backgroundColor: tokens.chip }}
          >
            <MoreIcon className="h-5 w-5" />
          </span>
        </div>
      </div>
      <div className="mt-3 rounded-xl p-3 text-[14px]" style={{ backgroundColor: tokens.chip }}>
        <p className="font-medium">
          {formatViews(video.viewCount)} &middot; {video.age}
        </p>
      </div>
    </>
  );
}
