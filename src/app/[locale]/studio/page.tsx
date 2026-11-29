import type { Metadata } from 'next';
import { startStudio } from '@/app/actions';
import { StudioShell } from '@/components/studio/StudioShell';
import { metadataFor } from '@/application/seo';
import { t, toLang, type Lang } from '@/i18n';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/studio', titleKey: 'studio.label', descriptionKey: 'studio.start.lede' });
}

const START_POINTS = [
  { id: 'photo', letter: 'A', title: 'studio.start.photo.label', body: 'studio.start.photo.text', exampleKey: null },
  { id: 'story', letter: 'B', title: 'studio.start.story.label', body: 'studio.start.story.text', exampleKey: null },
  { id: 'idea', letter: 'C', title: 'studio.start.idea.label', body: 'studio.start.idea.text', exampleKey: null },
] as const;

export default function StudioStartPage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);

  return (
    <StudioShell lang={lang} step={1} title={t(lang, 'studio.untitled')}>
      <h1 className="studio-title">{t(lang, 'studio.start.title')}</h1>
      <p className="section-lede">{t(lang, 'studio.start.lede')}</p>

      <div className="start-grid">
        {START_POINTS.map((point) => (
          <form key={point.id} action={startStudio.bind(null, lang)} className="start-card">
            <input type="hidden" name="startPoint" value={point.id} />
            <h2>{t(lang, point.title)}</h2>
            <p>{t(lang, point.body)}</p>
            {point.exampleKey && <p className="start-card__example">{t(lang, point.exampleKey)}</p>}
            <button type="submit" className="start-card__action">
              {t(lang, 'studio.start.choose')} →
            </button>
          </form>
        ))}
      </div>
    </StudioShell>
  );
}
