/** Ice cream and ping pong photos: one stop per visit, grouped by country. No DOM here, so it can be tested. */
export type PhotoKind = 'ice-cream' | 'ping-pong';

const ICONS: Record<PhotoKind, string> = { 'ice-cream': '🍦', 'ping-pong': '🏓' };

/** Five ice creams or bats, laid over a faded five and cut off at the rating, so that halves show. */
export const scoreIcons = (rating: number, kind: PhotoKind) => {
  const five = ICONS[kind].repeat(5);
  return `<i>${five}</i><b style="width:${rating * 20}%">${five}</b>`;
};

/** Photos from the same visit (same spot, place and day), in the order given. */
export function stops<T extends { spot?: string; place: string; date: Date }>(photos: readonly T[]): T[][] {
  const found = new Map<string, T[]>();
  for (const p of photos) {
    const key = [p.spot, p.place, p.date.getTime()].join('|');
    found.set(key, [...(found.get(key) ?? []), p]);
  }
  return [...found.values()];
}

const FULL_NAMES: Record<string, string> = { UK: 'United Kingdom', USA: 'United States' };

/** The country a place is in: "Palo Alto, California, USA" is in the United States. */
export const country = (place: string): string => {
  const last = place.split(', ').at(-1)!;
  return FULL_NAMES[last] ?? last;
};

const FLAGS: Record<string, string> = { Austria: '🇦🇹', France: '🇫🇷', Italy: '🇮🇹', 'United Kingdom': '🇬🇧', 'United States': '🇺🇸' };

/** A country's flag; add a new country to FLAGS. */
export function flag(name: string): string {
  const f = FLAGS[name];
  if (!f) throw new Error(`No flag for ${name}: add it to FLAGS in src/lib/photos.ts`);
  return f;
}

/** Stops under their countries, in alphabetical order. */
export function byCountry<T extends { place: string }>(list: readonly T[]): { country: string; stops: T[] }[] {
  const names = [...new Set(list.map((s) => country(s.place)))].sort();
  return names.map((name) => ({ country: name, stops: list.filter((s) => country(s.place) === name) }));
}

/** An OpenStreetMap page to embed: a pin, with the whole town or city around it. */
export function mapEmbed(lat: number, lon: number): string {
  const [dLat, dLon] = [0.025, 0.05];
  const box = [lon - dLon, lat - dLat, lon + dLon, lat + dLat].map((n) => n.toFixed(4)).join(',');
  return `https://www.openstreetmap.org/export/embed.html?${new URLSearchParams({ bbox: box, layer: 'mapnik', marker: `${lat},${lon}` })}`;
}

/** A web address short enough to read: the site, plus the account name on a social network. */
export function shortUrl(url: string): string {
  const { hostname, pathname } = new URL(url);
  const site = hostname.replace(/^www\./, '');
  return /^(instagram|facebook)\.com$/.test(site) ? site + pathname.replace(/\/$/, '') : site;
}

export const mapLink = (lat: number, lon: number): string => `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${lat},${lon}` })}`;
