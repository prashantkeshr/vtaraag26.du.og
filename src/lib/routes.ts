/**
 * Internal URLs. GitHub Pages serves folders, so every route ends in a slash:
 * linking without it would send visitors and crawlers through a redirect.
 */
export const gameUrl = (slug: string) => `/games/${slug}/`;
export const categoryUrl = (id: string) => `/categories/${id}/`;
export const collectionUrl = (id: string) => `/collections/${id}/`;
