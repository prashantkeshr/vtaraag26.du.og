import { categories, categoryName } from '../data/categories';
import { collections } from '../data/collections';
import { gamesInCategory, getGame, isPlayable, playableGames } from '../data/games';
import { gameContent } from '../data/games/content';
import { langs, localPages, otherNames, type LocalPage } from '../data/games/local';
import type { Category, Collection, Game } from '../types/game';
import { categoryUrl, collectionUrl, gameUrl, localUrl } from './routes';

/** Metadata builders shared by the runtime <head> manager and the static page generator. */
export interface PageMeta {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'game';
  /** Public path of a preview image, e.g. images/games/neon-grid.jpg */
  image?: string;
  /** Personal or unfinished pages: reachable, but kept out of search results. */
  noindex?: boolean;
  /** Page language; English when absent. */
  lang?: string;
  dir?: 'ltr' | 'rtl';
  locale?: string;
  /** The same page in every language, itself included, for hreflang. */
  alternates?: { lang: string; path: string }[];
}

/** hreflang values: Chinese pages are written in simplified characters. */
export const hreflang = (lang: string) => (lang === 'zh' ? 'zh-Hans' : lang);

export const SITE_TITLE = 'VOLTARA: Free Online Games, No Download or Sign-up';
export const SITE_DESCRIPTION = `Play ${playableGames.length} free browser games: carrom, ludo, 8 ball pool, chess, solitaire, mahjong, sudoku and more. No download, no account, works on phone and desktop.`;

export const staticMeta = {
  home: { title: SITE_TITLE, description: SITE_DESCRIPTION, path: '/' },
  discover: { title: 'All Free Online Games | VOLTARA', description: 'Search and filter every game on VOLTARA by type, controls, difficulty and length. Free, with no download and no account.', path: '/discover/' },
  categories: { title: 'Game Categories | VOLTARA', description: 'Browse free online games by category: board and card, puzzle, arcade, action, strategy, word, 2 player and more.', path: '/categories/' },
  favorites: { title: 'Favorites | VOLTARA', description: 'Games you saved on this device.', path: '/favorites/', noindex: true },
  recent: { title: 'Recently Played | VOLTARA', description: 'Your recently played games on this device.', path: '/recent/', noindex: true },
  settings: { title: 'Settings | VOLTARA', description: 'Appearance, motion, gameplay and privacy settings.', path: '/settings/', noindex: true },
} satisfies Record<string, PageMeta>;

/** English and translated versions of a game page, or undefined when it has only one. */
function gameAlternates(g: Game): PageMeta['alternates'] {
  const list = localPages[g.slug];
  return list && [{ lang: 'en', path: gameUrl(g.slug) }, ...list.map((l) => ({ lang: l.lang, path: localUrl(g.slug, l.lang) }))];
}

export function localMeta(g: Game, l: LocalPage): PageMeta {
  return {
    title: `${l.search} | VOLTARA`,
    description: l.summary,
    path: localUrl(g.slug, l.lang),
    type: 'game',
    image: g.thumbnail,
    lang: hreflang(l.lang),
    dir: langs[l.lang].dir,
    locale: langs[l.lang].locale,
    alternates: gameAlternates(g),
  };
}

export function localJsonLd(g: Game, l: LocalPage, origin: string): Json[] {
  const [game] = gameJsonLd(g, origin);
  const { '@context': _context, ...entity } = game;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: l.search,
      description: l.summary,
      url: origin + localUrl(g.slug, l.lang),
      inLanguage: hreflang(l.lang),
      mainEntity: { ...entity, name: l.name, alternateName: g.title, description: l.intro },
    },
    breadcrumbs(origin, [['VOLTARA', '/'], [g.title, gameUrl(g.slug)], [l.name, localUrl(g.slug, l.lang)]]),
  ];
}

export function gameMeta(g: Game): PageMeta {
  const c = gameContent[g.slug];
  if (!isPlayable(g)) {
    return { title: `${g.title} (in development) | VOLTARA`, description: g.tagline, path: gameUrl(g.slug), noindex: true };
  }
  const how = g.controls.includes('touch') ? 'on phone or desktop' : 'in your browser';
  return {
    title: c ? `${c.search} | VOLTARA` : `${g.title}: Play Free Online | VOLTARA`,
    description: `Play ${g.title} free ${how}. ${g.tagline} No download, no sign-up.`,
    path: gameUrl(g.slug),
    type: 'game',
    image: g.thumbnail,
    alternates: gameAlternates(g),
  };
}

const listNames = (list: Game[], n: number) => list.slice(0, n).map((g) => g.title).join(', ');

export const categoryGames = (c: Category) => gamesInCategory(c.id).filter(isPlayable).sort((a, b) => a.curatedRank - b.curatedRank);
export const collectionGames = (c: Collection) => c.slugs.map(getGame).filter((g): g is Game => Boolean(g && isPlayable(g)));

export function categoryMeta(c: Category): PageMeta {
  const list = categoryGames(c);
  return {
    title: `${c.name} Games: Play Free Online | VOLTARA`,
    description: `${c.description} Play ${listNames(list, 4)}${list.length > 4 ? ' and more' : ''} free in your browser, no download.`,
    path: categoryUrl(c.id),
    image: list[0]?.thumbnail,
    noindex: list.length === 0,
  };
}

export function collectionMeta(c: Collection): PageMeta {
  const list = collectionGames(c);
  return {
    title: `${c.title}: ${list.length} Free Games Online | VOLTARA`,
    description: `${c.description} Includes ${listNames(list, 4)}. Free in your browser, no download.`,
    path: collectionUrl(c.id),
    image: list[0]?.thumbnail,
  };
}

/* ── Structured data ─────────────────────────────────────────── */

type Json = Record<string, unknown>;

export function breadcrumbs(origin: string, trail: [string, string][]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + path })),
  };
}

export function siteJsonLd(origin: string): Json[] {
  return [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'VOLTARA', url: `${origin}/`, description: SITE_DESCRIPTION, inLanguage: 'en' },
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'VOLTARA', url: `${origin}/`, logo: `${origin}/icons/icon-512.png` },
  ];
}

export function listJsonLd(origin: string, name: string, path: string, list: Game[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: origin + path,
    mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: origin + gameUrl(g.slug) })) },
  };
}

export function gameJsonLd(g: Game, origin: string): Json[] {
  if (!isPlayable(g)) return [];
  return [
    {
      '@context': 'https://schema.org',
      '@type': ['VideoGame', 'WebApplication'],
      name: g.title,
      ...(otherNames[g.slug] ? { alternateName: otherNames[g.slug].map(([n]) => n) } : {}),
      description: g.description,
      url: origin + gameUrl(g.slug),
      ...(g.thumbnail ? { image: `${origin}/${g.thumbnail}` } : {}),
      genre: [categoryName(g.category), g.subcategory],
      keywords: g.tags.join(', '),
      gamePlatform: 'Web browser',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      playMode: g.multiplayer ? ['https://schema.org/SinglePlayer', 'https://schema.org/MultiPlayer'] : 'https://schema.org/SinglePlayer',
      datePublished: g.releaseDate,
      inLanguage: 'en',
      isAccessibleForFree: true,
      ...(g.source === 'original' ? { publisher: { '@type': 'Organization', name: 'VOLTARA', url: `${origin}/` } } : {}),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    breadcrumbs(origin, [['Games', '/'], [categoryName(g.category), categoryUrl(g.category)], [g.title, gameUrl(g.slug)]]),
  ];
}

export { categories, collections };
