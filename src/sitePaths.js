// Keep the same source usable at a domain root and below GitHub Pages' repository path.
export const siteBase = import.meta.env?.BASE_URL ?? '/';

export function siteUrl(path = '') {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path;
  return `${siteBase}${path.replace(/^\/+/, '')}`;
}

export function stripSiteBase(pathname) {
  const prefix = siteBase.replace(/\/$/, '');
  return prefix && (pathname === prefix || pathname.startsWith(`${prefix}/`))
    ? pathname.slice(prefix.length) || '/'
    : pathname;
}

const assetFields = new Set(['thumbnail', 'image', 'src', 'videoSrc', 'videoPoster', 'videoCaptions']);

export function withSiteAssetPaths(value) {
  if (Array.isArray(value)) return value.map(withSiteAssetPaths);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    key,
    assetFields.has(key) && typeof item === 'string'
      ? siteUrl(item)
      : withSiteAssetPaths(item),
  ]));
}
