import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { chooseStyle } from '@/app/actions';
import { StudioShell } from '@/components/studio/StudioShell';
import { listStyles } from '@/application/catalog';
import { metadataFor } from '@/application/seo';
import { href, t, toLang, type Lang } from '@/i18n';
import { readSession } from '@/infrastructure/session/session';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/studio/style', titleKey: 'studio.label', descriptionKey: 'studio.style.lede' });
}

export default function StudioStylePage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);
  const project = readSession().project;
  if (!project) redirect(href(lang, '/studio'));
  const styles = listStyles(lang);

  return (
    <StudioShell lang={lang} step={3} title={project.title || t(lang, 'studio.untitled')}>
      <div className="studio-copy">
        <h1 className="studio-title">{t(lang, 'studio.style.title')}</h1>
        <p className="section-lede">{t(lang, 'studio.style.lede')}</p>
      </div>

      <div className="style-grid">
        {styles.map((style) => (
          <form key={style.id} action={chooseStyle.bind(null, lang)} className="style-card">
            <input type="hidden" name="styleId" value={style.id} />
            <div className="style-card__swatch" style={{ background: style.palette[1] }} aria-hidden="true" />
            <div className="style-card__body">
              <h2>{style.name}</h2>
              <p>{style.description}</p>
            </div>
            <button type="submit" className="style-card__action">
              {t(lang, 'studio.style.choose')} →
            </button>
          </form>
        ))}
      </div>

      <div className="studio-actions">
        <a className="btn btn--ghost btn--sm" href={href(lang, '/studio/story')}>
          ← {t(lang, 'common.back')}
        </a>
        <span className="small muted">{t(lang, 'studio.style.hint')}</span>
      </div>
    </StudioShell>
  );
}
