'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { STUDIO_NAME } from '@/config/site';

const COPY = {
  en: {
    title: 'This page has not been painted yet.',
    body: `The page you were looking for is not part of ${STUDIO_NAME}. Everything you can buy here starts with something you made.`,
    studio: 'Start a piece',
    gallery: 'See the gallery',
  },
  zh: {
    title: '这一页还没有被画出来。',
    body: `你找的页面不在 ${STUDIO_NAME}。这里能买到的一切，都从你自己创作的东西开始。`,
    studio: '开始一件作品',
    gallery: '浏览作品集',
  },
};

export default function LocaleNotFound() {
  const pathname = usePathname() ?? '/';
  const lang = pathname === '/zh' || pathname.startsWith('/zh/') ? 'zh' : 'en';
  const copy = COPY[lang];
  const studioHref = lang === 'zh' ? '/zh/studio' : '/studio';
  const galleryHref = lang === 'zh' ? '/zh/gallery' : '/gallery';

  return (
    <div className="container page">
      <div className="empty empty--page">
        <span className="eyebrow">404</span>
        <h1>{copy.title}</h1>
        <p className="empty__text">{copy.body}</p>
        <div className="stack-inline">
          <Link href={studioHref} className="btn btn--primary btn--sm">
            {copy.studio}
          </Link>
          <Link href={galleryHref} className="btn btn--secondary btn--sm">
            {copy.gallery}
          </Link>
        </div>
      </div>
    </div>
  );
}
