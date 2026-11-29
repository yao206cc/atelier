'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Lang } from '@/i18n';

/**
 * Language switch as a real link: the server renders the other language, and
 * both URLs stay shareable and indexable.
 */
export function LangSwitch({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname() ?? '/';
  const bare = pathname === '/zh' ? '/' : pathname.replace(/^\/zh(?=\/|$)/, '') || '/';
  const target = lang === 'zh' ? bare : `/zh${bare === '/' ? '' : bare}`;

  return (
    <Link
      className="utility-link lang-switch"
      href={target || '/'}
      hrefLang={lang === 'zh' ? 'en-GB' : 'zh-CN'}
      lang={lang === 'zh' ? 'en-GB' : 'zh-CN'}
      aria-label={label}
    >
      {label}
    </Link>
  );
}
