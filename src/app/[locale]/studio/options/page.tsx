import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { chooseOption, regenerateOptions } from '@/app/actions';
import { ArtworkImage } from '@/components/artwork/ArtworkImage';
import { StudioShell } from '@/components/studio/StudioShell';
import { metadataFor } from '@/application/seo';
import { href, t, toLang, type Lang } from '@/i18n';
import { generateOptions } from '@/infrastructure/studio/generator';
import { readSession } from '@/infrastructure/session/session';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/studio/options', titleKey: 'studio.label', descriptionKey: 'studio.options.lede' });
}

export default function StudioOptionsPage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);
  const project = readSession().project;
  if (!project) redirect(href(lang, '/studio'));
  if (!project.styleId) redirect(href(lang, '/studio/style'));
  if (project.versions.length === 0) {
    project.versions = generateOptions(project);
  }
  const options = project.versions.slice(0, 3);

  return (
    <StudioShell lang={lang} step={4} title={project.title || t(lang, 'studio.untitled')}>
      <div className="studio-copy">
        <h1 className="studio-title">{t(lang, 'studio.options.title')}</h1>
        <p className="section-lede">{t(lang, 'studio.options.lede')}</p>
      </div>

      <div className="option-grid">
        {options.map((option, index) => (
          <form key={option.id} action={chooseOption.bind(null, lang)} className="option-card">
            <input type="hidden" name="versionId" value={option.id} />
            <div className="option-card__media">
              <ArtworkImage params={option.params} sourceImage={project.materials[0]?.url} />
            </div>
            <div className="option-card__head">
              <span className="option-card__label">{option.label}</span>
              <span className="option-card__index">Nº {String(index + 1).padStart(2, '0')}</span>
            </div>
            <p className="option-card__note">
              {t(lang, 'studio.options.note', { style: (project.styleId ?? '').replace(/-/g, ' ') })}
            </p>
            <button type="submit" className="btn btn--secondary btn--sm btn--block">
              {t(lang, 'studio.options.choose')}
            </button>
          </form>
        ))}
      </div>

      <div className="studio-actions">
        <form action={regenerateOptions.bind(null, lang)}>
          <button type="submit" className="btn btn--ghost btn--sm">
            {t(lang, 'studio.options.regenerate')}
          </button>
        </form>
        <a className="btn btn--ghost btn--sm" href={href(lang, '/studio/style')}>
          ← {t(lang, 'studio.options.changeStyle')}
        </a>
      </div>
    </StudioShell>
  );
}
