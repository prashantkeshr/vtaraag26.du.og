// Audits dist/ after a build: npm run check:seo
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const xml = readFileSync('dist/sitemap.xml', 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const origin = new URL(urls[0]).origin;
const problems = [];
const seen = { title: new Map(), desc: new Map() };
let alts = 0, links = 0, blocks = 0, minWords = [Infinity, ''];
const fileFor = (path) => join('dist', path.endsWith('/') ? `${path}index.html` : path);

for (const u of urls) {
  const path = new URL(u).pathname, bad = (m) => problems.push(`${path}: ${m}`);
  if (!path.endsWith('/')) bad('URL does not end in / (would redirect)');
  if (!existsSync(fileFor(path))) { bad('no file'); continue; }
  const html = readFileSync(fileFor(path), 'utf8');
  const pick = (re) => (html.match(re) ?? [])[1] ?? '';
  const title = pick(/<title>([^<]*)/).replace(/&amp;/g, '&'), desc = pick(/name="description" content="([^"]*)/).replace(/&amp;/g, '&');
  if (pick(/rel="canonical" href="([^"]*)/) !== u) bad('canonical differs from sitemap URL');
  if (/noindex/.test(html)) bad('noindex page in sitemap');
  if (!title || title.length > 70) bad(`title length ${title.length}: ${title}`);
  if (desc.length < (/lang="(ja|zh-Hans)"/.test(html) ? 35 : 50) || desc.length > 175) bad(`description length ${desc.length}`);
  for (const [k, v] of [['title', title], ['desc', desc]]) { if (seen[k].has(v)) bad(`duplicate ${k} with ${seen[k].get(v)}`); seen[k].set(v, path); }
  const root = pick(/<div id="root">([\s\S]*)<noscript>/);
  if ((root.match(/<h1/g) ?? []).length !== 1) bad('needs exactly one h1');
  const words = root.replace(/<nav>[\s\S]*?<\/nav>/, '').replace(/<[^>]+>/g, ' ').split(/\s+/).length;
  if (/^\/games\/[^/]+\/$/.test(path) && words < minWords[0]) minWords = [words, path];
  for (const m of root.matchAll(/(?:href|src)="(\/[^"]*)"/g)) { links++; if (!existsSync(fileFor(m[1]))) bad(`broken link ${m[1]}`); }
  // Every hreflang target must exist and point back here.
  for (const m of html.matchAll(/hreflang="([^"]+)" href="(https[^"]+)"/g)) {
    alts++;
    const f = fileFor(new URL(m[2]).pathname);
    if (!existsSync(f)) bad(`hreflang target missing ${m[2]}`);
    else if (!readFileSync(f, 'utf8').includes(`href="${u}"`)) bad(`hreflang not returned by ${m[2]}`);
  }
  const og = pick(/og:image" content="([^"]*)/); if (og && !existsSync(fileFor(new URL(og).pathname))) bad('og:image missing');
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) { blocks++; try { JSON.parse(m[1]); } catch { bad('invalid JSON-LD'); } }
}
console.log(`${origin}: ${urls.length} pages in sitemap, ${links} links, ${alts} hreflang links, ${blocks} JSON-LD blocks. Shortest game page: ${minWords[0]} words (${minWords[1]})`);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
console.log('No problems found.');
