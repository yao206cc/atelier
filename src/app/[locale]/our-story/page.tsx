import type { Metadata } from 'next';
import Link from 'next/link';
import { demoArtwork, artCredit } from '@/application/catalog';
import { metadataFor } from '@/application/seo';
import { STUDIO_NAME } from '@/config/site';
import { href, t, toLang, type Lang } from '@/i18n';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/our-story', titleKey: 'story.eyebrow', descriptionKey: 'story.lede' });
}

export default function OurStoryPage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);
  const hero = demoArtwork('hero');

  return (
    <div className="container page">
      <header className="page-head page-head--wide">
        <span className="eyebrow">{t(lang, 'story.eyebrow')}</span>
        <h1>{t(lang, 'story.title')}</h1>
      </header>

      <div className="story-layout">
        <div className="story-body">
          <section>
            <h2>{t(lang, 'story.vision.title')}</h2>
            <p>{t(lang, 'story.vision.body')}</p>
          </section>
          <section>
            <h2>{t(lang, 'story.how.title')}</h2>
            <ol className="story-steps">
              <li>
                <strong>{t(lang, 'home.process.step1.title')}</strong>
                <span>{t(lang, 'home.process.step1.body')}</span>
              </li>
              <li>
                <strong>{t(lang, 'home.process.step2.title')}</strong>
                <span>{t(lang, 'home.process.step2.body')}</span>
              </li>
              <li>
                <strong>{t(lang, 'home.process.step3.title')}</strong>
                <span>{t(lang, 'home.process.step3.body')}</span>
              </li>
            </ol>
          </section>
          <section id="materials">
            <h2>{t(lang, 'story.materials.title')}</h2>
            <p>{t(lang, 'story.materials.body')}</p>
          </section>
          <section id="care">
            <h2>{t(lang, 'story.care.title')}</h2>
            <p>{t(lang, 'story.care.body')}</p>
          </section>
          <section id="privacy">
            <h2>{t(lang, 'story.privacy.title')}</h2>
            <p>{t(lang, 'story.privacy.body')}</p>
          </section>
        </div>

        <aside className="story-aside">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.file} alt={`${t(lang, 'demo.artwork')} — ${artCredit(hero)}`} />
            <figcaption>{artCredit(hero)}</figcaption>
          </figure>
          <div className="story-facts">
            <h2>{t(lang, 'story.facts.title')}</h2>
            <dl>
              <div>
                <dt>{t(lang, 'story.facts.studio')}</dt>
                <dd>{STUDIO_NAME}</dd>
              </div>
              <div>
                <dt>{t(lang, 'story.facts.based')}</dt>
                <dd>{t(lang, 'story.facts.basedValue')}</dd>
              </div>
              <div>
                <dt>{t(lang, 'story.facts.shipping')}</dt>
                <dd>{t(lang, 'story.facts.shippingValue')}</dd>
              </div>
            </dl>
            <Link href={href(lang, '/studio')} className="btn btn--primary btn--sm btn--block">
              {t(lang, 'nav.createCta')}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
