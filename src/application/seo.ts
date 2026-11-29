import type { Metadata } from 'next';
import { STUDIO_NAME } from '@/config/site';
import { t, href, localeOf, type Lang, type MessageKey } from '@/i18n';

export const siteUrl = process.env.SITE_URL ?? `http://localhost:${process.env.PORT ?? 4173}`;

export interface SeoInput {
  lang: Lang;
  path: string;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
}

/**
 * Per-page metadata: title, description, canonical and the hreflang pair, so
 * both translations are indexable on their own URLs.
 */
export function metadataFor({ lang, path, titleKey, descriptionKey }: SeoInput): Metadata {
  const title = `${t(lang, titleKey)} — ${STUDIO_NAME}`;
  const description = t(lang, descriptionKey);

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}${href(lang, path)}`,
      languages: {
        'en-GB': `${siteUrl}${href('en', path)}`,
        'zh-CN': `${siteUrl}${href('zh', path)}`,
        'x-default': `${siteUrl}${href('en', path)}`,
      },
    },
    openGraph: {
      title,
      description,
      locale: localeOf(lang).replace('-', '_'),
      type: 'website',
    },
  };
}
