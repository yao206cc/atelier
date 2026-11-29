import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { HydrationMarker } from '@/components/common/HydrationMarker';
import { MotionLayer } from '@/components/common/MotionLayer';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { isLocale, t, type Lang } from '@/i18n';
import { cartCountOf, readSession } from '@/infrastructure/session/session';
import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/layout.css';
import '@/styles/components.css';
import '@/styles/home.css';
import '@/styles/gallery.css';
import '@/styles/shop.css';
import '@/styles/studio.css';
import '@/styles/cart.css';
import '@/styles/theme.css';
import '@/styles/scroll-motion.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? `http://localhost:${process.env.PORT ?? 4173}`),
};

export function generateStaticParams(): Array<{ locale: Lang }> {
  return [{ locale: 'en' }, { locale: 'zh' }];
}

export default function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const lang: Lang = params.locale;
  const cartCount = cartCountOf(readSession().cart);

  return (
    <html lang={lang === 'zh' ? 'zh-CN' : 'en-GB'}>
      <head>
        <link rel="preload" href="/fonts/fraunces-300-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/inter-400-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <meta name="theme-color" content="#f3eee3" />
      </head>
      <body>
        <HydrationMarker />
        <MotionLayer />
        <a className="visually-hidden" href="#main">
          {t(lang, 'common.skip')}
        </a>
        <SiteHeader lang={lang} cartCount={cartCount} />
        <main id="main">{children}</main>
        <SiteFooter lang={lang} />
        <script src="/js/app.js" defer />
      </body>
    </html>
  );
}
