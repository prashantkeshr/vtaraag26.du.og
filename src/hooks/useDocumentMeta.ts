import { useEffect } from 'react';
import { site } from '../config/site';
import { SITE_DESCRIPTION, SITE_TITLE, hreflang, type PageMeta } from '../lib/seo';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/** Keeps <title>, description, Open Graph and canonical in sync with the route. */
export function useDocumentMeta(meta: Partial<PageMeta> | null) {
  const title = meta?.title ?? SITE_TITLE;
  const description = meta?.description ?? SITE_DESCRIPTION;
  const path = meta?.path;
  const noindex = Boolean(meta?.noindex);
  const lang = meta?.lang ?? 'en';
  const alternates = JSON.stringify(meta?.alternates ?? []);
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    if (site.url && path !== undefined) {
      const href = site.url + path;
      setMeta('property', 'og:url', href);
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = href;
      document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((l) => l.remove());
      const list = JSON.parse(alternates) as NonNullable<PageMeta['alternates']>;
      for (const a of [...list, ...list.filter((x) => x.lang === 'en').map((x) => ({ ...x, lang: 'x-default' }))]) {
        const alt = document.createElement('link');
        alt.rel = 'alternate';
        alt.hreflang = hreflang(a.lang);
        alt.href = site.url + a.path;
        document.head.appendChild(alt);
      }
    }
  }, [title, description, path, noindex, lang, alternates]);
}
