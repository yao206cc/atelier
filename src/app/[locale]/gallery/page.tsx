import type { Metadata } from 'next';
import Link from 'next/link';
import { listGallery } from '@/application/catalog';
import { metadataFor } from '@/application/seo';
import { href, t, toLang, type Lang } from '@/i18n';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/gallery', titleKey: 'gallery.eyebrow', descriptionKey: 'gallery.lede' });
}

export default function GalleryPage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);
  const artworks = listGallery(lang);

  return (
    <div className="container page">
      <header className="page-head">
        <span className="eyebrow">{t(lang, 'gallery.eyebrow')}</span>
        <h1>{t(lang, 'gallery.title')}</h1>
      </header>

      <div className="gallery-grid">
        {artworks.map((artwork, index) => (
          <Link key={artwork.id} href={href(lang, `/gallery/${artwork.id}`)} className="gallery-card">
            <div className="gallery-card__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={artwork.image} alt={`${artwork.title} — ${t(lang, 'demo.artwork')}`} loading="lazy" />
            </div>
            <div className="gallery-card__meta">
              <span className="gallery-card__index">Nº {String(index + 1).padStart(2, '0')}</span>
              <h2>{artwork.title}</h2>
              <span className="gallery-card__subject">{t(lang, `demo.subject.${artwork.subject}`)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
