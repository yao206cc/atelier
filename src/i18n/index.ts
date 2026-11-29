import { localeOf, splitLocale, translate, type Lang, type MessageKey } from './translation';

export type { Lang, MessageKey };
export { translate, localeOf };

export const LOCALES: Lang[] = ['en', 'zh'];

export function isLocale(value: string): value is Lang {
  return value === 'en' || value === 'zh';
}

/** Language for a route param, falling back to English. */
export function toLang(param: string | undefined): Lang {
  return param && isLocale(param) ? param : 'en';
}

/**
 * Public URL for a page in a language: English has no prefix, Chinese uses /zh.
 */
export function href(lang: Lang, path = '/'): string {
  if (lang === 'zh') return path === '/' ? '/zh' : `/zh${path}`;
  return path;
}

/** The same page in the other language, for the switch link and hreflang. */
export function alternateHref(lang: Lang, path: string): string {
  return href(lang === 'en' ? 'zh' : 'en', path);
}

export function t(lang: Lang, key: MessageKey, vars?: Record<string, string | number>): string {
  return translate(lang, key, vars);
}

/** Strip a `/zh` prefix from a URL path (used for canonical/hreflang). */
export function barePath(pathname: string): string {
  return splitLocale(pathname).path;
}

export function canonicalUrl(siteUrl: string, lang: Lang, path: string): string {
  return `${siteUrl}${href(lang, path)}`;
}
