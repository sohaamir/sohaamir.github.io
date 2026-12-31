import { getCollection } from 'astro:content';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spineWidth } from './misc';
import { byFileOrder } from './previews';
import { withBase } from './url';

// Heights vary a little so the row looks like a real shelf.
const HEIGHTS = [252, 238, 262, 244, 228, 256, 234, 248];

/** The books in shelf order, ready to draw: `vars` holds each one's size, spine cloth and cover as CSS variables. */
export async function shelfBooks() {
  const root = process.cwd();
  const entries = byFileOrder(await getCollection('books'), readFileSync(resolve(root, 'src/content/books.yml'), 'utf8'));
  return entries.map(({ id, data }, i) => {
    // The spine strips are a few hundred bytes each, so they travel with the page.
    const cloth = readFileSync(resolve(root, 'public/assets/img/books', `${id}.spine.webp`)).toString('base64');
    return {
      ...data,
      id,
      spine: data.spine ?? data.title,
      spineAuthor: data.spineAuthor ?? data.author.split(' ').at(-1),
      cover: withBase(`/assets/img/books/${id}.webp`),
      vars: `--w:${spineWidth(data.pages)}px;--h:${HEIGHTS[i % HEIGHTS.length]}px;--ink:${data.ink};--r:${data.ratio};--cloth:url(data:image/webp;base64,${cloth})`,
    };
  });
}
