/** The sections of the miscellaneous channel: its index cards, the strip on each page, and the sitemap. */
export interface MiscSection {
  slug: string;
  label: string;
  icon: string;
  blurb: string;
  /** Site-relative path; pass through withBase() before use as a URL. */
  path: string;
}

const make = (slug: string, label: string, icon: string, blurb: string): MiscSection => ({
  slug,
  label,
  icon,
  blurb,
  path: `/miscellaneous/${slug}/`,
});

export const MISC_SECTIONS: readonly MiscSection[] = [
  make('bookshelf', 'Bookshelf', '📚', 'The books on my shelf. Pick one up to see what it is about.'),
  make('ice-cream', 'Ice cream', '🍦', 'Ice creams from my travels, by country, with a score for each.'),
  make('ping-pong', 'Ping pong', '🏓', 'Ping pong tables from my travels, by country, with a score for each.'),
  make('reading-list', 'Reading list', '🎲', 'Questions worth asking, and the articles that try to answer them.'),
];

export function miscSection(slug: string): MiscSection {
  const s = MISC_SECTIONS.find((x) => x.slug === slug);
  if (!s) throw new Error(`Unknown miscellaneous section: ${slug}`);
  return s;
}

/** Spine thickness in px: thicker for longer books, within what still fits a readable title. */
export const spineWidth = (pages: number): number => Math.round(Math.min(84, Math.max(40, 22 + pages / 13)));
