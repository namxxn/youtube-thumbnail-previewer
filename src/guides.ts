// Every guide on the site. The Guides index lists them in this order, and each
// guide page reads its own entry for its title, description, dates and byline.
export interface Guide {
  slug: string;
  /** Full path, since the size guide predates the /guides folder. */
  path: string;
  title: string;
  /** Shorter title for the Guides index and breadcrumbs. */
  shortTitle: string;
  description: string;
  published: string;
  updated?: string;
}

export const GUIDE_AUTHOR = 'Thumbnail Previewer';

export const GUIDES: Guide[] = [
  {
    slug: 'youtube-thumbnail-size',
    path: '/youtube-thumbnail-size',
    title: 'YouTube thumbnail size',
    shortTitle: 'Thumbnail size',
    description:
      "YouTube's recommended size for video and Shorts thumbnails, whether 1280×720 is still enough, and a checker for your own image.",
    published: '2026-12-04',
  },
  {
    slug: 'youtube-title-character-limit',
    path: '/guides/youtube-title-character-limit',
    title: 'YouTube title character limit: where titles get cut off',
    shortTitle: 'Title length',
    description:
      'YouTube allows 100 characters, but the feed shows far fewer. We measured where 484 trending titles get cut off on desktop and mobile.',
    published: '2026-12-04',
  },
  {
    slug: 'text-on-youtube-thumbnails',
    path: '/guides/text-on-youtube-thumbnails',
    title: 'How much text fits on a YouTube thumbnail?',
    shortTitle: 'Thumbnail text',
    description:
      'The same thumbnail with 2, 5 and 9 words, measured at the size viewers see it. How much smaller each extra word makes your text.',
    published: '2026-12-04',
  },
  {
    slug: 'youtube-thumbnail-fonts',
    path: '/guides/youtube-thumbnail-fonts',
    title: 'Best fonts for YouTube thumbnails, measured at feed size',
    shortTitle: 'Thumbnail fonts',
    description:
      'Eleven free fonts, the same four words, the same space. Condensed fonts set the words up to twice as tall at the size viewers see.',
    published: '2026-12-04',
  },
];

export function getGuide(slug: string): Guide {
  const guide = GUIDES.find((entry) => entry.slug === slug);
  if (!guide) throw new Error(`Unknown guide: ${slug}`);
  return guide;
}
