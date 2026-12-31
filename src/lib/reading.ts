import { getCollection } from 'astro:content';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { byFileOrder } from './previews';

/** Card colours, one per theme, dark enough for white text; themes beyond these reuse them in turn. */
const COLORS = [
  '#a83f3c', '#2d5f8a', '#7a4d1f', '#5a3f86', '#23694b', '#8a3568',
  '#3b4aa0', '#1c6a72', '#9a4a12', '#566020', '#4a5563', '#7d2435',
  '#1f5f8f', '#6b4423', '#94374f', '#2f6b2f', '#5b4b9a',
];

/** The reading list in file order, each article with its theme's colour, plus the themes in order. */
export async function readingList() {
  const file = readFileSync(resolve(process.cwd(), 'src/content/reading.yml'), 'utf8');
  const entries = byFileOrder(await getCollection('reading'), file);
  const names = [...new Set(entries.map((e) => e.data.theme))];
  const color = (theme: string) => COLORS[names.indexOf(theme) % COLORS.length];
  return {
    articles: entries.map(({ id, data }) => ({ ...data, id, color: color(data.theme) })),
    themes: names.map((name) => ({ name, color: color(name) })),
  };
}
