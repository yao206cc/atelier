import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { confirmArtwork } from '@/app/actions';
import { ArtworkImage } from '@/components/artwork/ArtworkImage';
import { StudioShell } from '@/components/studio/StudioShell';
import { metadataFor } from '@/application/seo';
import { href, t, toLang, type Lang } from '@/i18n';
import { readSession } from '@/infrastructure/session/session';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/studio/confirm', titleKey: 'studio.label', descriptionKey: 'studio.confirm.lede' });
}

export default function StudioConfirmPage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);
  const project = readSession().project;
  if (!project) redirect(href(lang, '/studio'));
  const selected =
    project.versions.find((version) => version.id === project.selectedVersionId) ??
    project.versions[project.versions.length - 1];
  if (!selected) redirect(href(lang, '/studio/options'));

  return (
    <StudioShell lang={lang} step={6} title={project.title || t(lang, 'studio.untitled')}>
      <div className="studio-copy">
        <h1 className="studio-title">{t(lang, 'studio.confirm.title')}</h1>
        <p className="section-lede">{t(lang, 'studio.confirm.lede')}</p>
      </div>

      <div className="studio-layout">
        <div className="studio-canvas">
          <div className="artwork-frame">
            <ArtworkImage params={selected.params} sourceImage={project.materials[0]?.url} />
          </div>
          <div className="studio-canvas__caption">
            <span>{selected.label}</span>
            <span>{t(lang, 'studio.confirm.caption')}</span>
          </div>
        </div>

        <aside className="studio-side">
          <form action={confirmArtwork.bind(null, lang)} className="studio-form">
            <label className="field">
              <span className="field__label">{t(lang, 'studio.confirm.nameLabel')}</span>
              <input
                className="input"
                name="title"
                defaultValue={project.title || t(lang, 'studio.untitled')}
                maxLength={80}
              />
            </label>
            <label className="field">
              <span className="field__label">{t(lang, 'studio.confirm.caption')}</span>
              <input
                className="input"
                name="caption"
                defaultValue={selected.params.caption ?? ''}
                placeholder={t(lang, 'studio.confirm.captionPlaceholder')}
                maxLength={32}
              />
              <span className="field__hint">{t(lang, 'studio.confirm.captionHint')}</span>
            </label>
            <button type="submit" className="btn btn--secondary btn--sm btn--block">
              {t(lang, 'studio.confirm.save')}
            </button>
          </form>

          <div className="studio-actions studio-actions--stack">
            <Link href={href(lang, '/shop/framed-print?from=studio')} className="btn btn--primary btn--block">
              {t(lang, 'studio.confirm.productCta')}
            </Link>
            <Link href={href(lang, '/studio/refine')} className="btn btn--ghost btn--sm btn--block">
              ← {t(lang, 'studio.refine.title')}
            </Link>
          </div>
        </aside>
      </div>
    </StudioShell>
  );
}
