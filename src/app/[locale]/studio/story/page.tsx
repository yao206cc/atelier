import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { saveStory } from '@/app/actions';
import { StudioShell } from '@/components/studio/StudioShell';
import { metadataFor } from '@/application/seo';
import { href, t, toLang, type Lang } from '@/i18n';
import { readSession } from '@/infrastructure/session/session';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/studio/story', titleKey: 'studio.label', descriptionKey: 'studio.story.lede' });
}

export default function StudioStoryPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  const lang: Lang = toLang(params.locale);
  const project = readSession().project;
  if (!project) redirect(href(lang, '/studio'));

  const error =
    searchParams.error === 'type'
      ? t(lang, 'studio.upload.typeError')
      : searchParams.error === 'size'
        ? t(lang, 'studio.upload.sizeError')
        : null;

  return (
    <StudioShell lang={lang} step={2} title={project.title || t(lang, 'studio.untitled')}>
      <div className="studio-copy">
        <h1 className="studio-title">{t(lang, 'studio.story.title')}</h1>
        <p className="section-lede">{t(lang, 'studio.story.lede')}</p>
      </div>

      <form action={saveStory.bind(null, lang)} className="studio-form" encType="multipart/form-data">
        <label className="field">
          <span className="field__label">{t(lang, 'studio.story.nameLabel')}</span>
          <input
            className="input"
            name="title"
            defaultValue={project.title}
            placeholder={t(lang, 'studio.story.namePlaceholder')}
            maxLength={80}
          />
        </label>

        <label className="field">
          <span className="field__label">{t(lang, 'studio.story.fieldLabel')}</span>
          <textarea
            className="input input--area"
            name="story"
            rows={6}
            defaultValue={project.story}
            placeholder={t(lang, 'studio.story.placeholder')}
            maxLength={1200}
          />
          <span className="field__hint">{t(lang, 'studio.story.hint')}</span>
        </label>

        <div className="upload">
          <label className="upload__label" htmlFor="photo">
            {t(lang, 'studio.upload.title')}
          </label>
          <input
            id="photo"
            className="upload__input"
            type="file"
            name="photo"
            accept="image/jpeg,image/png,image/webp"
            data-upload-input
          />
          <p className="upload__hint">{t(lang, 'studio.upload.hint')}</p>
          <p className="upload__preview" data-upload-preview>
            {project.materials[0] ? project.materials[0].name : ''}
          </p>
          {error && <p className="field__error">{error}</p>}
        </div>

        <div className="studio-actions">
          <button type="submit" className="btn btn--primary">
            {t(lang, 'common.continue')}
          </button>
          <span className="small muted">{t(lang, 'studio.upload.optional')}</span>
        </div>
      </form>
    </StudioShell>
  );
}
