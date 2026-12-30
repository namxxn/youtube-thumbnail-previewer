import type { Video } from '../types';
import { formatDuration, formatViews } from '../format';
import { ThumbnailImage } from './ThumbnailImage';

type CardVariant = 'desktop' | 'mobile';

interface VideoCardProps {
  video: Video;
  variant: CardVariant;
}

export function VideoCard({ video, variant }: VideoCardProps) {
  const isMobile = variant === 'mobile';

  return (
    <article className="flex flex-col">
      <Thumbnail video={video} rounded={!isMobile} />
      <div className={isMobile ? 'flex gap-3 px-3 py-3' : 'flex gap-3 pt-3'}>
        <Avatar video={video} />
        <div className="min-w-0 flex-1">
          {/* YouTube clamps feed titles to two lines; the rest is truncated with an ellipsis. */}
          <h3
            className={`line-clamp-2 font-medium text-[var(--yt-text)] ${
              isMobile ? 'text-[14px] leading-[20px]' : 'text-[16px] leading-[22px]'
            }`}
          >
            {video.title}
          </h3>
          {isMobile ? (
            <p className="mt-0.5 text-[12px] leading-[18px] text-[var(--yt-secondary)]">
              {video.channelName} &middot; {formatViews(video.viewCount)} &middot; {video.age}
            </p>
          ) : (
            <div className="mt-1 text-[14px] leading-[20px] text-[var(--yt-secondary)]">
              <p>{video.channelName}</p>
              <p>
                {formatViews(video.viewCount)} &middot; {video.age}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

interface ThumbnailProps {
  video: Video;
  rounded: boolean;
}

function Thumbnail({ video, rounded }: ThumbnailProps) {
  return (
    <div
      className={`relative aspect-video w-full overflow-hidden [container-type:inline-size] bg-neutral-800 ${
        rounded ? 'rounded-xl' : ''
      }`}
    >
      <ThumbnailImage thumbnail={video.thumbnail} />
      {video.isNew && <NewBadge />}
      {/* Duration badge: 12px/500 on rgba(0,0,0,0.8), 4px radius, 3px/4px padding. */}
      <span className="absolute bottom-2 right-2 rounded-[4px] bg-black/80 px-[4px] py-[3px] text-[12px] font-medium leading-none text-white">
        {formatDuration(video.durationSeconds)}
      </span>
    </div>
  );
}

// "New" badge YouTube puts on recent uploads. On the 168px Suggested
// thumbnail it matches the duration badge: 12px text, 3px/4px padding, 4px
// radius and inset. Feed cards are wider, so there it grows with the
// thumbnail, but only at 35% of the proportional rate: about 15px text on a
// ~300px desktop card and about 18px on the 390px mobile one. cqw is the
// thumbnail's width / 100 (its wrapper is an inline-size container).
const REFERENCE_WIDTH = 168;
const GROWTH = 0.35;
function scaled(px: number) {
  const fixed = px * (1 - GROWTH);
  const fluid = ((px * GROWTH) / REFERENCE_WIDTH) * 100;
  return `calc(${fixed.toFixed(2)}px + ${fluid.toFixed(3)}cqw)`;
}
const SCALED_BADGE_STYLE = {
  top: scaled(8),
  left: scaled(8),
  padding: `${scaled(3)} ${scaled(4)}`,
  borderRadius: scaled(4),
  fontSize: scaled(12),
};

function NewBadge({ compact = false }: { compact?: boolean }) {
  const base = 'absolute bg-white/90 font-medium leading-none text-[#0f0f0f]';
  if (compact) {
    return (
      <span className={`${base} left-1 top-1 rounded-[4px] px-[4px] py-[3px] text-[12px]`}>
        New
      </span>
    );
  }
  return (
    <span className={base} style={SCALED_BADGE_STYLE}>
      New
    </span>
  );
}

// YouTube uses a 36px channel avatar beside the title in the home feed and a
// 40px one under the player on the watch page.
export function Avatar({ video, size = 36 }: { video: Video; size?: number }) {
  const dimension = { width: size, height: size };
  if (video.avatarSrc) {
    return (
      <img
        src={video.avatarSrc}
        alt=""
        width={size}
        height={size}
        // crossOrigin so ggpht avatars can be painted into the capture canvas.
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
        className="shrink-0 rounded-full bg-neutral-700 object-cover"
        style={dimension}
      />
    );
  }
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full text-sm font-medium text-white"
      style={{ ...dimension, backgroundColor: video.avatarColor }}
    >
      {video.channelName.charAt(0).toUpperCase()}
    </div>
  );
}

// Watch-page "Up next" row: a 250x140 thumbnail with the title and metadata
// stacked beside it, and no channel avatar. Current YouTube gives the
// thumbnail ~62% of the 402px sidebar, so the 12px duration badge reads small.
export function CompactVideoCard({ video }: { video: Video }) {
  return (
    <article className="flex gap-3 pb-3">
      <div className="relative aspect-video w-[250px] shrink-0 overflow-hidden rounded-lg bg-neutral-800">
        <ThumbnailImage thumbnail={video.thumbnail} />
        {video.isNew && <NewBadge compact />}
        <span className="absolute bottom-1 right-1 rounded-[4px] bg-black/80 px-[4px] py-[3px] text-[12px] font-medium leading-none text-white">
          {formatDuration(video.durationSeconds)}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-3 text-[14px] font-medium leading-[20px] text-[var(--yt-text)]">
          {video.title}
        </h3>
        <div className="mt-1 text-[12px] leading-[18px] text-[var(--yt-secondary)]">
          <p className="truncate">{video.channelName}</p>
          <p>
            {formatViews(video.viewCount)} &middot; {video.age}
          </p>
        </div>
      </div>
    </article>
  );
}
