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
  make('bookshelf', 'Bookshelf', '📚', 'An up-to-date list of books in my collection.'),
  make('ice-cream', 'Ice cream', '🍦', 'I like to eat ice cream when travelling, here are some that I have tried!'),
  make('ping-pong', 'Ping pong', '🏓', 'I have found some interesting locations for ping pong tables when travelling!'),
  make('reading-list', 'My reading list', '📄', 'Have a read through a selection of papers from my Zotero library, covering a wide variety of topics!'),
];

export function miscSection(slug: string): MiscSection {
  const s = MISC_SECTIONS.find((x) => x.slug === slug);
  if (!s) throw new Error(`Unknown miscellaneous section: ${slug}`);
  return s;
}

/** Spine thickness in px: thicker for longer books, within what still fits a readable title. */
export const spineWidth = (pages: number): number => Math.round(Math.min(84, Math.max(40, 22 + pages / 13)));
