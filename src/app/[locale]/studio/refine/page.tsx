import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { refineArtwork, selectVersion } from '@/app/actions';
import { ArtworkImage } from '@/components/artwork/ArtworkImage';
import { StudioShell } from '@/components/studio/StudioShell';
import { metadataFor } from '@/application/seo';
import { href, t, toLang, type Lang, type MessageKey } from '@/i18n';
import { readSession } from '@/infrastructure/session/session';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/studio/refine', titleKey: 'studio.label', descriptionKey: 'studio.refine.lede' });
}

export default function StudioRefinePage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  const lang: Lang = toLang(params.locale);
  const project = readSession().project;
  if (!project) redirect(href(lang, '/studio'));
  if (project.versions.length === 0) redirect(href(lang, '/studio/options'));

  const selected = project.versions.find((version) => version.id === project.selectedVersionId) ?? project.versions[0];
  const source = project.materials[0]?.url;

  return (
    <StudioShell lang={lang} step={5} title={project.title || t(lang, 'studio.untitled')}>
      <div className="studio-copy">
        <h1 className="studio-title">{t(lang, 'studio.refine.title')}</h1>
        <p className="section-lede">{t(lang, 'studio.refine.lede')}</p>
      </div>

      <div className="studio-layout">
        <div className="studio-canvas">
          <div className="artwork-frame">
            <ArtworkImage params={selected.params} sourceImage={source} />
          </div>
          <div className="studio-canvas__caption">
            <span>{selected.label}</span>
            <span>{t(lang, 'studio.refine.caption')}</span>
          </div>
        </div>

        <aside className="studio-side">
          <h2 className="studio-side__title">{t(lang, 'studio.refine.ask')}</h2>
          <form action={refineArtwork.bind(null, lang)} className="studio-chat">
            <label className="visually-hidden" htmlFor="request">
              {t(lang, 'studio.refine.ask')}
            </label>
            <textarea
              id="request"
              name="request"
              rows={3}
              className="input input--area"
              placeholder={t(lang, 'studio.refine.placeholder')}
              required
            />
            {searchParams.error === 'empty' && <p className="field__error">{t(lang, 'studio.refine.empty')}</p>}
            <div className="studio-chat__suggestions">
              {['warmer', 'minimal', 'painterly'].map((tone) => (
                <button key={tone} type="submit" name="request" value={t(lang, `studio.refine.quick.${tone}` as MessageKey)} className="chip">
                  {t(lang, `studio.refine.quick.${tone}` as MessageKey)}
                </button>
              ))}
            </div>
            <button type="submit" className="btn btn--primary btn--sm btn--block">
              {t(lang, 'studio.refine.send')}
            </button>
          </form>

          <h2 className="studio-side__title">{t(lang, 'studio.refine.versions')}</h2>
          <div className="version-strip">
            {project.versions.map((version) => (
              <form key={version.id} action={selectVersion.bind(null, lang)}>
                <input type="hidden" name="versionId" value={version.id} />
                <button
                  type="submit"
                  className={`version-chip${version.id === selected.id ? ' is-active' : ''}`}
                  aria-current={version.id === selected.id}
                >
                  {version.label}
                </button>
              </form>
            ))}
          </div>
          {project.versions.length > 1 && (
            <p className="small muted">{t(lang, 'studio.refine.versionsHint', { count: project.versions.length })}</p>
          )}
        </aside>
      </div>

      <div className="studio-actions">
        <Link href={href(lang, '/studio/confirm')} className="btn btn--primary">
          {t(lang, 'studio.refine.looksRight')}
        </Link>
        <Link className="btn btn--ghost btn--sm" href={href(lang, '/studio/options')}>
          ← {t(lang, 'studio.options.title')}
        </Link>
      </div>
    </StudioShell>
  );
}
