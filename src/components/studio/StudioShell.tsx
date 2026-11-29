import Link from 'next/link';
import type { ReactNode } from 'react';
import { STUDIO_NAME } from '@/config/site';
import { href, t, type Lang } from '@/i18n';

const STEPS = [
  { path: '/studio', key: 'studio.step.start' },
  { path: '/studio/story', key: 'studio.step.story' },
  { path: '/studio/style', key: 'studio.step.direction' },
  { path: '/studio/options', key: 'studio.step.generate' },
  { path: '/studio/refine', key: 'studio.step.refine' },
  { path: '/studio/confirm', key: 'studio.step.confirm' },
] as const;

export function StudioShell({
  lang,
  step,
  title,
  children,
}: {
  lang: Lang;
  step: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="container">
      <div className="studio-shell">
        <div className="studio-topbar">
          <div>
            <span className="eyebrow">{t(lang, 'studio.label')}</span>
            <p className="studio-topbar__title">{title}</p>
          </div>
          <nav className="stepper" aria-label={t(lang, 'studio.label')}>
            {STEPS.map((item, index) => (
              <span
                key={item.path}
                className={`stepper__item${index + 1 === step ? ' is-active' : ''}${index + 1 < step ? ' is-done' : ''}`}
                aria-current={index + 1 === step ? 'step' : undefined}
              >
                <span className="stepper__index">{index + 1}</span>
                {t(lang, item.key)}
              </span>
            ))}
          </nav>
          <Link href={href(lang, '/')} className="btn btn--ghost btn--sm">
            {t(lang, 'studio.saveExit')}
          </Link>
        </div>

        <p className="studio-step-label">{t(lang, 'studio.stepOf', { current: step, total: STEPS.length })}</p>
        {children}
        <p className="studio-footnote">{t(lang, 'studio.footerNote', { studio: STUDIO_NAME })}</p>
      </div>
    </div>
  );
}
