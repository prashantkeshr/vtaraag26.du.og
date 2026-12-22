import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { categoryName } from '../src/data/categories';
import { games, isPlayable, playableGames } from '../src/data/games';
import { gameContent } from '../src/data/games/content';
import { relatedGames } from '../src/lib/recommend';
import { categoryUrl, collectionUrl, gameUrl } from '../src/lib/routes';
import { breadcrumbs, categories, categoryGames, categoryMeta, collectionGames, collectionMeta, collections, gameJsonLd, gameMeta, listJsonLd, siteJsonLd, staticMeta, type PageMeta } from '../src/lib/seo';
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

/** Bump when page text changes meaningfully; used as <lastmod>. */
const CONTENT_UPDATED = '2026-12-23';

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

function gameBody(g: Game): string {
  const c = gameContent[g.slug];
  const li = (items: string[]) => items.map((x) => `<li>${esc(x)}</li>`).join('');
  return [
    `<p><a href="${categoryUrl(g.category)}">${esc(categoryName(g.category))} games</a></p>`,
    `<h1>${esc(g.title)}</h1><p>${esc(g.tagline)}</p>`,
    isPlayable(g) && g.thumbnail ? `<img src="/${g.thumbnail}" alt="${esc(g.title)} gameplay" width="800" height="500" />` : '',
    `<p>${esc(g.description)}</p>`,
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
          url ? `<meta property="og:url" content="${url}" />` : '',
          origin && p.image ? `<meta property="og:image" content="${origin}/${p.image}" />` : '',
          p.path === '/' && googleVerification ? `<meta name="google-site-verification" content="${esc(googleVerification)}" />` : '',
          ...(origin ? p.jsonLd ?? [] : []).map((d) => `<script type="application/ld+json" data-voltara="page">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`),
        ]
          .filter(Boolean)
          .join('\n    ');
        const body = (NAV + p.body).replace(/(href|src)="\//g, `$1="${prefix}/`);
        return [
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
          .map((p) => `  <url><loc>${origin}${p.path}</loc><lastmod>${CONTENT_UPDATED}</lastmod>${p.type === 'game' && p.image ? `<image:image><image:loc>${origin}/${p.image}</image:loc></image:image>` : ''}</url>`);
        writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`);
        writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
      } else {
        writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n');
      }

      // Service worker precache: app shell, hashed assets, and every local game.
      const swPath = join(out, 'sw.js');
      // Route HTML stays out (the SPA shell serves every route offline); game HTML goes in.
      const files = walk(out)
        .map((f) => relative(out, f).split(sep).join('/'))
        .filter((f) => !['sw.js', '404.html', 'CNAME', '.nojekyll', 'sitemap.xml', 'robots.txt'].includes(f) && !f.endsWith('.map'))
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
