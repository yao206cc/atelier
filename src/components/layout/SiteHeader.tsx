import Link from 'next/link';
import { STUDIO_NAME } from '@/config/site';
import { href, t, type Lang } from '@/i18n';
import { LangSwitch } from './LangSwitch';

const NAV = [
  { path: '/gallery', key: 'nav.gallery' },
  { path: '/shop', key: 'nav.shop' },
  { path: '/studio', key: 'nav.create' },
  { path: '/our-story', key: 'nav.story' },
] as const;

export function SiteHeader({ lang, cartCount }: { lang: Lang; cartCount: number }) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link href={href(lang, '/')} className="brand" aria-label={`${STUDIO_NAME} home`}>
          {STUDIO_NAME}
          <span className="brand__mark">{t(lang, 'nav.brandMark')}</span>
        </Link>

        <nav className="nav" aria-label="Primary">
          {NAV.map((item) => (
            <Link key={item.path} href={href(lang, item.path)} className="nav__link">
              {t(lang, item.key)}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          <LangSwitch lang={lang} label={t(lang, 'lang.switch')} />
          <Link href={href(lang, '/cart')} className="utility-link">
            {t(lang, 'nav.basket')}
            <sup>{String(cartCount).padStart(2, '0')}</sup>
          </Link>
          <Link href={href(lang, '/studio')} className="btn btn--primary btn--sm utility-link--create">
            {t(lang, 'nav.createCta')}
          </Link>

          <details className="mobile-menu">
            <summary className="mobile-toggle">{t(lang, 'nav.menu')}</summary>
            <div className="mobile-nav">
              {NAV.map((item, index) => (
                <Link key={item.path} href={href(lang, item.path)} className="mobile-nav__link">
                  {t(lang, item.key)}
                  <span>{String(index + 1).padStart(2, '0')}</span>
                </Link>
              ))}
              <Link href={href(lang, '/cart')} className="mobile-nav__link">
                {t(lang, 'nav.basket')}
                <span>{String(NAV.length + 1).padStart(2, '0')}</span>
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
