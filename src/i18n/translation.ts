import { en, type MessageKey } from './en';
import { zh } from './zh';

export type Lang = 'en' | 'zh';
export type { MessageKey };

export const LANGS: ReadonlyArray<{ id: Lang; label: string; locale: string; prefix: string }> = [
  { id: 'en', label: 'English', locale: 'en-GB', prefix: '' },
  { id: 'zh', label: '中文', locale: 'zh-CN', prefix: '/zh' },
];

const DICTS: Record<Lang, Record<MessageKey, string>> = { en, zh };

type Vars = Record<string, string | number>;

export function translate(lang: Lang, key: MessageKey, vars?: Vars): string {
  const template = DICTS[lang][key] ?? DICTS.en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name];
    return value === undefined ? match : String(value);
  });
}

export function localeOf(lang: Lang): string {
  return LANGS.find((item) => item.id === lang)?.locale ?? 'en-GB';
}

export function prefixOf(lang: Lang): string {
  return LANGS.find((item) => item.id === lang)?.prefix ?? '';
}

/** Split `/zh/shop` into `{ lang: 'zh', path: '/shop' }`. */
export function splitLocale(pathname: string): { lang: Lang; path: string } {
  if (pathname === '/zh' || pathname.startsWith('/zh/')) {
    return { lang: 'zh', path: pathname.slice(3) || '/' };
  }
  return { lang: 'en', path: pathname };
}

/** URL of `path` in the given language. */
export function localizedUrl(lang: Lang, pathname: string, search = ''): string {
  const { path } = splitLocale(pathname);
  const base = prefixOf(lang);
  const withBase = `${base}${path === '/' ? '' : path}` || '/';
  return `${withBase}${search}`;
}

/** Same page in the other language — used by the switch link and hreflang. */
export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'zh' : 'en';
}
