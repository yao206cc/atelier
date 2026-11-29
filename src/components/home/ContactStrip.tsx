import Link from 'next/link';
import type { GalleryArtwork } from '@/domain/models';
import { href, t, type Lang } from '@/i18n';

/**
 * The one dense, colourful moment on the page: a contact sheet of demo frames.
 * Horizontal scroll with snap; no JavaScript, no carousel controls.
 */
export function ContactStrip({ lang, artworks }: { lang: Lang; artworks: GalleryArtwork[] }) {
  return (
    <section className="contact" aria-label={t(lang, 'home.contact.label')}>
      <div className="contact__head">
        <span>{t(lang, 'home.contact.label')}</span>
        <span>{t(lang, 'home.contact.note')}</span>
      </div>
      <div className="contact__strip">
        {artworks.map((artwork, index) => (
          <Link key={artwork.id} href={href(lang, `/gallery/${artwork.id}`)} className="contact__frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artwork.image} alt={artwork.title} loading="lazy" />
            <span className="contact__no">{String(index + 1).padStart(2, '0')}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
