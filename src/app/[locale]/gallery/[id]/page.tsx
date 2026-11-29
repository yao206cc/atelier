import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findGalleryArtwork } from '@/application/catalog';
import { metadataFor } from '@/application/seo';
import { href, t, toLang, type Lang } from '@/i18n';

export function generateMetadata({ params }: { params: { locale: string; id: string } }): Metadata {
  const lang = toLang(params.locale);
  const artwork = findGalleryArtwork(lang, params.id);
  return metadataFor({
    lang,
    path: `/gallery/${params.id}`,
    titleKey: 'gallery.eyebrow',
    descriptionKey: artwork ? 'gallery.lede' : 'common.notFound.title',
  });
}

export default function GalleryDetailPage({ params }: { params: { locale: string; id: string } }) {
  const lang: Lang = toLang(params.locale);
  const artwork = findGalleryArtwork(lang, params.id);
  if (!artwork) notFound();

  return (
    <div className="container page">
      <Link href={href(lang, '/gallery')} className="back-link">
        ← {t(lang, 'common.backToGallery')}
      </Link>

      <article className="gallery-detail">
        <div className="gallery-detail__media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={artwork.image} alt={`${artwork.title} — ${t(lang, 'demo.artwork')}`} />
          <div className="gallery-detail__caption">
            <span>{artwork.credit ?? artwork.sourceLabel}</span>
            <span>{t(lang, 'demo.artwork')}</span>
          </div>
        </div>

        <div className="gallery-detail__copy">
          <span className="eyebrow">{t(lang, `demo.subject.${artwork.subject}`)}</span>
          <h1>{artwork.title}</h1>
          <p className="section-lede">{artwork.story}</p>
          <p className="gallery-detail__note">{t(lang, 'gallery.detailNote')}</p>
          <div className="stack-inline">
            <Link href={href(lang, '/studio')} className="btn btn--primary">
              {t(lang, 'home.hero.cta')}
            </Link>
            <Link href={href(lang, '/shop')} className="btn btn--secondary">
              {t(lang, 'gallery.detailCta')}
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
