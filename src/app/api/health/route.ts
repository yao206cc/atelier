import { NextResponse } from 'next/server';
import { isLocale, type Lang } from '@/i18n';
import { cartCountOf, readSession } from '@/infrastructure/session/session';

/** Demo health + session probe. No personal data is returned. */
export function GET(request: Request): NextResponse {
  const value = new URL(request.url).searchParams.get('lang') ?? 'en';
  const lang: Lang = isLocale(value) ? value : 'en';
  return NextResponse.json({
    status: 'ok',
    demo: true,
    lang,
    cartItems: cartCountOf(readSession().cart),
    uptime: Math.round(process.uptime()),
  });
}
