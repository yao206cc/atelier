import type { Metadata } from 'next';
import Link from 'next/link';
import { CompareSlider } from '@/components/artwork/CompareSlider';
import { ContactStrip } from '@/components/home/ContactStrip';
import { ProductCard } from '@/components/product/ProductCard';
import { demoArtwork, findGalleryArtwork, listFeaturedProducts, listGallery } from '@/application/catalog';
import { metadataFor } from '@/application/seo';
import { href, t, toLang, type Lang } from '@/i18n';
import { artworkParams } from '@/infrastructure/catalog/styles';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/', titleKey: 'footer.tagline', descriptionKey: 'home.hero.lede' });
}

const CASE_IDS = ['gal_waited', 'gal_engagement', 'gal_table', 'gal_venice'] as const;

const PROCESS_STEPS = [
  { title: 'home.process.step1.title', body: 'home.process.step1.body' },
  { title: 'home.process.step2.title', body: 'home.process.step2.body' },
  { title: 'home.process.step3.title', body: 'home.process.step3.body' },
] as const;

export default function HomePage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);
  const gallery = listGallery(lang);
  const featured = listFeaturedProducts(lang);
  const hero = demoArtwork('hero');
  const compare = findGalleryArtwork(lang, 'gal_waited') ?? gallery[0];
  const compareParams = artworkParams('classic-painting', 4821, { warmth: 0.62, composition: 0.46 });

  return (
    <>
      <section className="home-hero">
        <div className="home-hero__rail">
          <span>{t(lang, 'home.strip.est')}</span>
          <span>{t(lang, 'home.strip.free')}</span>
          <span>{t(lang, 'home.strip.made')}</span>
        </div>

        <div className="home-hero__copy">
          <h1 className="home-hero__title">
            {t(lang, 'home.hero.line1')}
            <br />
            {t(lang, 'home.hero.line2')} {t(lang, 'home.hero.line3')}
          </h1>
          <p className="home-hero__lede">{t(lang, 'home.hero.lede')}</p>
          <div className="home-hero__actions">
            <Link href={href(lang, '/studio')} className="btn btn--primary">
              {t(lang, 'home.hero.cta')}
            </Link>
            <Link href={href(lang, '/gallery')} className="link-arrow">
              {t(lang, 'home.hero.secondary')} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <figure className="home-hero__media">
          <div className="home-hero__frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.file} alt={t(lang, 'demo.artwork')} />
          </div>
          <figcaption className="home-hero__caption">
            <span>{t(lang, 'demo.artwork')}</span>
            <span>{t(lang, 'home.hero.captionEnd')}</span>
          </figcaption>
        </figure>
      </section>

      <ContactStrip lang={lang} artworks={gallery.slice(0, 6)} />

      <section className="container home-compare">
        <div className="home-compare__copy">
          <span className="eyebrow">{t(lang, 'home.compare.eyebrow')}</span>
          <h2>{t(lang, 'home.compare.title')}</h2>
          <p className="section-lede">{t(lang, 'home.compare.lede')}</p>
          <Link href={href(lang, '/studio')} className="link-arrow">
            {t(lang, 'home.compare.cta')} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <figure className="home-compare__figure">
          {compare && (
            <CompareSlider
              image={compare.image}
              params={compareParams}
              ratio="1 / 1"
              label={compare.title}
              beforeLabel={t(lang, 'compare.before')}
              afterLabel={t(lang, 'compare.after')}
            />
          )}
          <figcaption className="home-compare__hint">
            {compare ? t(lang, 'home.compare.hint', { title: compare.title }) : ''}
          </figcaption>
        </figure>
      </section>

      <section className="home-cases">
        <div className="section-head">
          <div className="section-head__text">
            <span className="eyebrow">{t(lang, 'home.cases.eyebrow')}</span>
            <h2>{t(lang, 'home.cases.title')}</h2>
          </div>
          <div className="section-aside">
            <Link href={href(lang, '/gallery')} className="link-arrow">
              {t(lang, 'home.cases.all')} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="home-cases__grid">
          {CASE_IDS.map((id, index) => {
            const artwork = gallery.find((item) => item.id === id);
            if (!artwork) return null;
            return (
              <Link
                key={id}
                href={href(lang, `/gallery/${artwork.id}`)}
                className={`case ${index % 2 === 0 ? 'case--wide' : 'case--narrow'} case--overlay`}
              >
                <div className="case__media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={artwork.image} alt={`${artwork.title} — ${t(lang, 'demo.artwork')}`} loading="lazy" />
                  <span className="case__cue">{t(lang, 'gallery.detailCta')} →</span>
                </div>
                <div className="case__head">
                  <span className="case__title">{artwork.title}</span>
                  <span className="case__label">{t(lang, `demo.subject.${artwork.subject}`)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container home-process">
        <div className="home-process__lede">
          <span className="eyebrow">{t(lang, 'home.process.eyebrow')}</span>
          <h2>{t(lang, 'home.process.title')}</h2>
          <p className="section-lede">{t(lang, 'home.process.lede')}</p>
          <Link href={href(lang, '/studio')} className="btn btn--secondary">
            {t(lang, 'home.process.cta')}
          </Link>
        </div>
        <div className="home-process__steps">
          {PROCESS_STEPS.map((step, index) => (
            <div className="step-row" key={step.title}>
              <span className="step-row__index">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="step-row__title">{t(lang, step.title)}</h3>
                <p className="step-row__body">{t(lang, step.body)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container home-products">
        <div className="section-head">
          <div className="section-head__text">
            <span className="eyebrow">{t(lang, 'home.products.eyebrow')}</span>
            <h2>{t(lang, 'home.products.title')}</h2>
          </div>
          <div className="section-aside">
            <Link href={href(lang, '/shop')} className="link-arrow">
              {t(lang, 'home.products.all')} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="home-products__grid">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} lang={lang} index={index} />
          ))}
        </div>
      </section>

      <section className="container home-closing">
        <span className="eyebrow">{t(lang, 'home.closing.eyebrow')}</span>
        <h2>{t(lang, 'home.closing.title')}</h2>
        <div className="home-closing__row">
          <Link href={href(lang, '/studio')} className="btn btn--primary">
            {t(lang, 'home.closing.cta')}
          </Link>
          <p className="small muted">{t(lang, 'home.closing.note')}</p>
        </div>
      </section>
    </>
  );
}
