import { describe, expect, it } from 'vitest';
import { byCountry, country, flag, mapEmbed, mapLink, scoreIcons, shortUrl, stops } from '../../src/lib/photos';

describe('ice cream and ping pong stops', () => {
  it('always shows five icons, cut off at the score', () => {
    expect(scoreIcons(3.5, 'ice-cream')).toBe('<i>🍦🍦🍦🍦🍦</i><b style="width:70%">🍦🍦🍦🍦🍦</b>');
    expect(scoreIcons(5, 'ping-pong')).toBe('<i>🏓🏓🏓🏓🏓</i><b style="width:100%">🏓🏓🏓🏓🏓</b>');
  });

  it('counts photos from one visit as one stop, and two visits as two', () => {
    const a = { place: 'Cluny, France', date: new Date('2024-09-17') };
    const b = { ...a, date: new Date('2024-09-24') };
    const c = { ...a, spot: 'Le Cloître' };
    expect(stops([a, b, { ...a }, c])).toEqual([[a, a], [b], [c]]);
  });

  it('puts stops under their full country name, in alphabetical order', () => {
    expect(country('Palo Alto, California, USA')).toBe('United States');
    const at = (place: string) => ({ place });
    const groups = byCountry(['Vienna, Austria', 'London, UK', 'Rome, Italy', 'Nottingham, UK'].map(at));
    expect(groups.map((g) => [g.country, g.stops.length])).toEqual([['Austria', 1], ['Italy', 1], ['United Kingdom', 2]]);
    expect(flag('Italy')).toBe('🇮🇹');
    expect(() => flag('Atlantis')).toThrow(/add it to FLAGS/);
  });

  it('shortens a web address to the site, or to the account on a social network', () => {
    expect(shortUrl('https://www.creamscafe.com/our-stores/nottingham/')).toBe('creamscafe.com');
    expect(shortUrl('https://www.instagram.com/yummypositano/')).toBe('instagram.com/yummypositano');
  });

  it('puts the pin in the middle of the map', () => {
    const q = new URL(mapEmbed(47.553, 13.6511)).searchParams;
    expect(q.get('marker')).toBe('47.553,13.6511');
    const [w, s, e, n] = q.get('bbox')!.split(',').map(Number);
    expect((w + e) / 2).toBeCloseTo(13.6511, 3);
    expect((s + n) / 2).toBeCloseTo(47.553, 3);
    expect(new URL(mapLink(47.553, 13.6511)).searchParams.get('query')).toBe('47.553,13.6511');
  });
});
