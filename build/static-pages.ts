import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { categoryName } from '../src/data/categories';
import { games, isPlayable, playableGames } from '../src/data/games';
import { gameContent } from '../src/data/games/content';
import { langs, localPages, otherNames, type LocalPage } from '../src/data/games/local';
import { relatedGames } from '../src/lib/recommend';
import { categoryUrl, collectionUrl, gameUrl, localUrl } from '../src/lib/routes';
import { hreflang, breadcrumbs, categories, categoryGames, categoryMeta, collectionGames, collectionMeta, collections, gameJsonLd, gameMeta, listJsonLd, localJsonLd, localMeta, siteJsonLd, staticMeta, type PageMeta } from '../src/lib/seo';
import type { Game } from '../src/types/game';

/**
 * Post-build static generation:
 *  - one index.html per route with its own title, description, canonical,
 *    Open Graph, JSON-LD and readable body content with internal links
 *  - 404.html SPA fallback for GitHub Pages
 *  - sitemap.xml (with images) and robots.txt when VITE_SITE_URL is set
 *  - the precache list for the service worker
 *
 * Every canonical URL ends in "/", because that is the URL the host serves
 * without a redirect.
 */

/** <lastmod> dates. Bump the one whose page text changed; search engines ignore dates that move for no reason. */
const CONTENT_UPDATED = '2026-12-23';
/** Home, discover, category and collection pages: bump when games are added. */
const LISTS_UPDATED = '2026-12-26';
/** Game pages whose own text changed after CONTENT_UPDATED. New games use their release date. */
const GAMES_UPDATED: Record<string, string> = Object.fromEntries(['chess', 'checkers', 'block-drop', 'slide-puzzle', 'backgammon', 'dominoes'].map((slug) => [slug, '2026-12-26']));

function lastmod(path: string): string {
  if (/^\/(about|privacy|terms|contact)\/$/.test(path)) return CONTENT_UPDATED;
  const slug = path.match(/^\/games\/([^/]+)\/$/)?.[1] ?? path.match(/^\/games\/([^/]+)\//)?.[1];
  if (!slug) return LISTS_UPDATED;
  const local = path !== gameUrl(slug);
  const release = games.find((g) => g.slug === slug)?.releaseDate ?? '';
  return [CONTENT_UPDATED, release, local ? '' : GAMES_UPDATED[slug] ?? ''].sort().pop()!;
}

/** /llms.txt: a plain summary of the site for AI assistants (llmstxt.org). */
function llmsTxt(origin: string): string {
  const listed = categories.map((c) => [c, playableGames.filter((g) => g.category === c.id)] as const).filter(([, l]) => l.length);
  return [
    '# VOLTARA',
    `> ${staticMeta.home.description}`,
    'Every game runs in the browser on phones, tablets and computers. Games are free, with no download, account or betting. Multiplayer games are played on one shared screen or against the computer; there is no online play against strangers.',
    ...listed.map(([c, l]) => `## ${c.name} games\n\n${l.map((g) => `- [${g.title}](${origin}${gameUrl(g.slug)}): ${g.tagline}${g.players ? ` Players: ${g.players}.` : ''}`).join('\n')}`),
    `## Collections\n\n${collections.map((c) => `- [${c.title}](${origin}${collectionUrl(c.id)}): ${c.description}`).join('\n')}`,
    `## Pages in other languages\n\n${playableGames.flatMap((g) => (localPages[g.slug] ?? []).map((l) => `- [${l.name}](${origin}${localUrl(g.slug, l.lang)}): ${g.title} in ${langs[l.lang].label}`)).join('\n')}`,
  ].join('\n\n') + '\n';
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

interface Page extends PageMeta {
  body: string;
  jsonLd?: Record<string, unknown>[];
}

const gameLinks = (list: Game[]) => `<ul>${list.map((g) => `<li><a href="${gameUrl(g.slug)}">${esc(g.title)}</a>: ${esc(g.tagline)}</li>`).join('')}</ul>`;
const NAV = `<nav><a href="/">VOLTARA</a> <a href="/discover/">All games</a> ${categories.filter((c) => categoryGames(c).length).map((c) => `<a href="${categoryUrl(c.id)}">${esc(c.name)}</a>`).join(' ')}</nav>`;

const hreflangLinks = (origin: string, list: NonNullable<PageMeta['alternates']>) =>
  [...list.map((a) => [hreflang(a.lang), a.path]), ...list.filter((a) => a.lang === 'en').map((a) => ['x-default', a.path])]
    .map(([lang, path]) => `<link rel="alternate" hreflang="${lang}" href="${origin}${path}" />`)
    .join('\n    ');

function langLinks(g: Game, current: string): string {
  const list = localPages[g.slug];
  if (!list) return '';
  return `<ul>${[{ lang: 'en', label: 'English', path: gameUrl(g.slug) }, ...list.map((l) => ({ lang: l.lang as string, label: langs[l.lang].label, path: localUrl(g.slug, l.lang) }))]
    .filter((l) => l.lang !== current)
    .map((l) => `<li><a href="${l.path}" hreflang="${l.lang}" lang="${l.lang}">${esc(l.label)}</a></li>`)
    .join('')}</ul>`;
}

function localBody(g: Game, l: LocalPage): string {
  const t = langs[l.lang];
  const li = (items: string[]) => items.map((x) => `<li>${esc(x)}</li>`).join('');
  return [
    `<article dir="${t.dir}"><h1>${esc(l.name)}</h1><p>${esc(l.summary)}</p>`,
    g.thumbnail ? `<img src="/${g.thumbnail}" alt="${esc(l.name)}" width="800" height="500" />` : '',
    `<p>${esc(l.intro)}</p>`,
    `<h2>${esc(t.how)}</h2><ol>${li(l.how)}</ol><h2>${esc(t.tips)}</h2><ul>${li(l.tips)}</ul>`,
    `<h2>${esc(t.faq)}</h2>${l.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}</article>`,
    langLinks(g, l.lang),
    `<h2>${esc(t.more)}</h2><ul>${sameLanguage(g, l.lang)}</ul>`,
  ].join('');
}

/** Other games with a page in this language. */
function sameLanguage(g: Game, lang: string): string {
  const list = playableGames.flatMap((o) => (localPages[o.slug] ?? []).filter((l) => l.lang === lang && o.slug !== g.slug).map((l) => `<li><a href="${localUrl(o.slug, lang)}">${esc(l.name)}</a></li>`));
  return list.length ? list.join('') : relatedGames(g, 4).map((o) => `<li><a href="${gameUrl(o.slug)}">${esc(o.title)}</a></li>`).join('');
}

function gameBody(g: Game): string {
  const c = gameContent[g.slug];
  const li = (items: string[]) => items.map((x) => `<li>${esc(x)}</li>`).join('');
  return [
    `<p><a href="${categoryUrl(g.category)}">${esc(categoryName(g.category))} games</a></p>`,
    `<h1>${esc(g.title)}</h1><p>${esc(g.tagline)}</p>`,
    isPlayable(g) && g.thumbnail ? `<img src="/${g.thumbnail}" alt="${esc(g.title)} gameplay" width="800" height="500" />` : '',
    `<p>${esc(g.description)}</p>`,
    otherNames[g.slug] ? `<p>Also known as ${otherNames[g.slug].map(([n, l]) => `${esc(n)} (${esc(l)})`).join(', ')}.</p>` : '',
    langLinks(g, 'en'),
    g.instructions.length ? `<h2>How to play ${esc(g.title)}</h2><ol>${li(g.instructions)}</ol>` : '',
    g.keyBindings.length ? `<h2>Keyboard controls</h2><ul>${li(g.keyBindings.map((k) => `${k.keys}: ${k.action}`))}</ul>` : '',
    c ? `<h2>Tips</h2><ul>${li(c.tips)}</ul><h2>Questions</h2>${c.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : '',
    `<h2>Related games</h2>${gameLinks(relatedGames(g, 6))}`,
  ].join('');
}

function pages(origin: string): Page[] {
  const info = (name: string, description: string): Page => ({ title: `${name} | VOLTARA`, description, path: `/${name.toLowerCase()}/`, body: `<h1>${name}</h1><p>${esc(description)}</p>` });
  return [
    {
      ...staticMeta.home,
      image: 'icons/icon-512.png',
      jsonLd: siteJsonLd(origin),
      body: `<h1>Free online games</h1><p>${esc(staticMeta.home.description)}</p>${gameLinks(playableGames)}<h2>Collections</h2><ul>${collections.map((c) => `<li><a href="${collectionUrl(c.id)}">${esc(c.title)}</a></li>`).join('')}</ul>`,
    },
    { ...staticMeta.discover, body: `<h1>All games</h1>${gameLinks(playableGames)}`, jsonLd: [listJsonLd(origin, 'All games', '/discover/', playableGames)] },
    { ...staticMeta.categories, body: `<h1>Game categories</h1><ul>${categories.map((c) => `<li><a href="${categoryUrl(c.id)}">${esc(c.name)}</a>: ${esc(c.description)}</li>`).join('')}</ul>` },
    { ...staticMeta.favorites, body: '<h1>Favorites</h1>' },
    { ...staticMeta.recent, body: '<h1>Recently played</h1>' },
    { ...staticMeta.settings, body: '<h1>Settings</h1>' },
    info('About', 'VOLTARA is a free, instant-play browser gaming platform with no account and no download.'),
    info('Privacy', 'How VOLTARA handles your data: locally, in your browser.'),
    info('Terms', 'Terms of use for VOLTARA, a free browser gaming site: how the games are provided and what is expected of players.'),
    info('Contact', 'How to get in touch with VOLTARA, report a problem with a game, or raise a rights concern.'),
    ...categories.map((c): Page => {
      const list = categoryGames(c);
      return {
        ...categoryMeta(c),
        body: `<h1>${esc(c.name)} games</h1><p>${esc(c.intro)}</p>${gameLinks(list)}`,
        jsonLd: [listJsonLd(origin, `${c.name} games`, categoryUrl(c.id), list), breadcrumbs(origin, [['Games', '/'], ['Categories', '/categories/'], [c.name, categoryUrl(c.id)]])],
      };
    }),
    ...collections.map((c): Page => {
      const list = collectionGames(c);
      return {
        ...collectionMeta(c),
        body: `<h1>${esc(c.title)}</h1><p>${esc(c.intro)}</p>${gameLinks(list)}`,
        jsonLd: [listJsonLd(origin, c.title, collectionUrl(c.id), list), breadcrumbs(origin, [['Games', '/'], [c.title, collectionUrl(c.id)]])],
      };
    }),
    ...games.map((g): Page => ({ ...gameMeta(g), jsonLd: gameJsonLd(g, origin), body: gameBody(g) })),
    ...playableGames.flatMap((g) => (localPages[g.slug] ?? []).map((l): Page => ({ ...localMeta(g, l), jsonLd: localJsonLd(g, l, origin), body: localBody(g, l) }))),
  ];
}

export function staticPages(siteUrl: string, googleVerification: string): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'voltara-static-pages',
    apply: 'build',
    configResolved(c) {
      config = c;
    },
    closeBundle() {
      const missing = playableGames.filter((g) => g.source === 'original' && !gameContent[g.slug]).map((g) => g.slug);
      if (missing.length) throw new Error(`Add search text in src/data/games/content.ts for: ${missing.join(', ')}`);

      const out = config.build.outDir;
      const prefix = config.base.replace(/\/$/, '');
      const origin = siteUrl ? siteUrl.replace(/\/$/, '') + prefix : '';
      const template = readFileSync(join(out, 'index.html'), 'utf8');
      const meta = (re: RegExp, value: string) => (html: string) => html.replace(re, (_m, open: string) => open + esc(value));

      const render = (p: Page) => {
        const url = origin ? origin + p.path : '';
        const head = [
          p.noindex ? '<meta name="robots" content="noindex, follow" />' : '<meta name="robots" content="index, follow, max-image-preview:large" />',
          url && !p.noindex ? `<link rel="canonical" href="${url}" />` : '',
          url && p.alternates ? hreflangLinks(origin, p.alternates) : '',
          p.locale ? `<meta property="og:locale" content="${p.locale}" />` : '',
          url ? `<meta property="og:url" content="${url}" />` : '',
          origin && p.image ? `<meta property="og:image" content="${origin}/${p.image}" />` : '',
          p.path === '/' && googleVerification ? `<meta name="google-site-verification" content="${esc(googleVerification)}" />` : '',
          ...(origin ? p.jsonLd ?? [] : []).map((d) => `<script type="application/ld+json" data-voltara="page">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`),
        ]
          .filter(Boolean)
          .join('\n    ');
        const body = (NAV + p.body).replace(/(href|src)="\//g, `$1="${prefix}/`);
        return [
          (h: string) => (p.lang ? h.replace('<html lang="en"', () => `<html lang="${p.lang}"`) : h),
          (h: string) => h.replace(/<title>.*?<\/title>/, () => `<title>${esc(p.title)}</title>`),
          meta(/(<meta name="description" content=")[^"]*/, p.description),
          meta(/(<meta property="og:title" content=")[^"]*/, p.title),
          meta(/(<meta property="og:description" content=")[^"]*/, p.description),
          meta(/(<meta name="twitter:title" content=")[^"]*/, p.title),
          meta(/(<meta name="twitter:description" content=")[^"]*/, p.description),
          meta(/(<meta name="twitter:card" content=")[^"]*/, p.type === 'game' ? 'summary_large_image' : 'summary'),
          (h: string) => h.replace('<!--voltara:head-->', () => head),
          (h: string) => h.replace('<div id="root"></div>', () => `<div id="root"><div class="prerender">${body}</div></div>`),
        ].reduce((h, f) => f(h), template);
      };

      const all = pages(origin);
      for (const p of all) {
        const dir = join(out, ...p.path.split('/').filter(Boolean));
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, 'index.html'), render(p));
      }
      writeFileSync(join(out, '404.html'), template.replace('<!--voltara:head-->', '<meta name="robots" content="noindex" />'));

      if (origin) {
        const urls = all
          .filter((p) => !p.noindex)
          .map((p) => `  <url><loc>${origin}${p.path}</loc><lastmod>${lastmod(p.path)}</lastmod>${p.type === 'game' && p.image ? `<image:image><image:loc>${origin}/${p.image}</image:loc></image:image>` : ''}</url>`);
        writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`);
        writeFileSync(join(out, 'llms.txt'), llmsTxt(origin));
        writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
      } else {
        writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n');
      }

      // Service worker precache: app shell, hashed assets, and every local game.
      const swPath = join(out, 'sw.js');
      // Route HTML stays out (the SPA shell serves every route offline); game HTML goes in.
      const files = walk(out)
        .map((f) => relative(out, f).split(sep).join('/'))
        .filter((f) => !['sw.js', '404.html', 'CNAME', '.nojekyll', 'sitemap.xml', 'robots.txt', 'llms.txt'].includes(f) && !f.endsWith('.map'))
        .filter((f) => !f.endsWith('.html') || f === 'index.html' || /^games\/[^/]+\/game\.html$/.test(f));
      const hash = createHash('sha1');
      files.forEach((f) => hash.update(f).update(readFileSync(join(out, f))));
      const swSource = readFileSync(swPath, 'utf8');
      const version = hash.update(swSource).digest('hex').slice(0, 10);
      writeFileSync(
        swPath,
        swSource.replace('self.__VOLTARA_PRECACHE__ = [];', () => `self.__VOLTARA_PRECACHE__ = ${JSON.stringify(files)};`).replace("'voltara-dev'", `'voltara-${version}'`),
      );
    },
  };
}
