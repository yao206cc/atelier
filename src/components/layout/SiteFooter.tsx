import Link from 'next/link';
import { STUDIO_NAME } from '@/config/site';
import { href, t, type Lang } from '@/i18n';

export function SiteFooter({ lang }: { lang: Lang }) {
  const columns = [
    {
      title: t(lang, 'footer.shop'),
      links: [
        { label: t(lang, 'footer.framedPrints'), path: '/shop/framed-print' },
        { label: t(lang, 'footer.canvasArt'), path: '/shop/canvas-print' },
        { label: t(lang, 'footer.artBooks'), path: '/shop/art-book' },
        { label: t(lang, 'footer.allProducts'), path: '/shop' },
      ],
    },
    {
      title: t(lang, 'footer.studio'),
      links: [
        { label: t(lang, 'footer.create'), path: '/studio' },
        { label: t(lang, 'footer.gallery'), path: '/gallery' },
        { label: t(lang, 'footer.story'), path: '/our-story' },
      ],
    },
    {
      title: t(lang, 'footer.care'),
      links: [
        { label: t(lang, 'footer.delivery'), path: '/our-story#care' },
        { label: t(lang, 'footer.materials'), path: '/our-story#materials' },
        { label: t(lang, 'footer.privacy'), path: '/our-story#privacy' },
      ],
    },
  ];

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Link href={href(lang, '/')} className="brand">
              {STUDIO_NAME}
            </Link>
            <p>{t(lang, 'footer.tagline')}</p>
            <p>{t(lang, 'footer.demoNotice')}</p>
          </div>
          {columns.map((column) => (
            <div className="site-footer__col" key={column.title}>
              <p className="site-footer__title">{column.title}</p>
              <ul>
                {column.links.map((link) => (
                  <li key={link.path}>
                    <Link href={href(lang, link.path)}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="site-footer__wordmark" aria-hidden="true">
          {STUDIO_NAME}
        </p>

        <div className="site-footer__legal">
          <span>{t(lang, 'footer.legal', { year: new Date().getFullYear(), studio: STUDIO_NAME })}</span>
          <span>{t(lang, 'footer.credits')}</span>
        </div>
      </div>
    </footer>
  );
}
