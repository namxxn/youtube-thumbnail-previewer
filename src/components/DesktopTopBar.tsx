import type { Theme } from '../theme';
import { THEMES } from '../theme';
import { BellIcon, CreateIcon, MenuIcon, MicIcon, SearchIcon, YouTubeLogo } from './icons';

// Signed-out desktop masthead shared by the home feed and the watch page.
export function DesktopTopBar({ theme }: { theme: Theme }) {
  const tokens = THEMES[theme];
  const borderColor = theme === 'dark' ? '#303030' : '#d9d9d9';
  // Top bar is 56px tall.
  return (
    <header className="flex h-14 items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <MenuIcon className="h-6 w-6" />
        <YouTubeLogo className="h-5 w-24" />
      </div>
      <div className="flex flex-1 items-center justify-center px-10">
        <div
          className="flex w-full max-w-[540px] items-center rounded-l-full border px-4 py-2 text-[var(--yt-secondary)]"
          style={{ borderColor }}
        >
          <span>Search</span>
        </div>
        <button
          type="button"
          className="rounded-r-full border border-l-0 px-5 py-2"
          style={{ borderColor, backgroundColor: tokens.chip }}
          aria-label="Search"
        >
          <SearchIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          className="ml-3 rounded-full p-2.5"
          style={{ backgroundColor: tokens.chip }}
          aria-label="Search with voice"
        >
          <MicIcon className="h-5 w-5" />
        </button>
      </div>
      <div className="flex items-center gap-5">
        <CreateIcon className="h-6 w-6" />
        <BellIcon className="h-6 w-6" />
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
          Y
        </div>
      </div>
    </header>
  );
}
