import { NextResponse } from 'next/server';
import { listGallery, listProducts, listStyles } from '@/application/catalog';
import { isLocale, type Lang } from '@/i18n';

function langOf(request: Request): Lang {
  const value = new URL(request.url).searchParams.get('lang') ?? 'en';
  return isLocale(value) ? value : 'en';
}

/** Mock JSON API. The same use cases power the server-rendered pages. */
export function GET(request: Request): NextResponse {
  const lang = langOf(request);
  return NextResponse.json({
    products: listProducts(lang),
    gallery: listGallery(lang),
    styles: listStyles(lang),
    demo: true,
  });
}
