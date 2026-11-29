import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { metadataFor } from '@/application/seo';
import { formatPrice } from '@/domain/format';
import { formatDate } from '@/domain/format';
import { href, localeOf, t, toLang, type Lang } from '@/i18n';
import { findOrder } from '@/infrastructure/session/session';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/order', titleKey: 'success.title', descriptionKey: 'success.lede' });
}

export default function OrderPage({ params }: { params: { locale: string; reference: string } }) {
  const lang: Lang = toLang(params.locale);
  const order = findOrder(params.reference);
  if (!order) notFound();

  return (
    <div className="container page">
      <div className="success">
        <span className="success__mark" aria-hidden="true">
          ✓
        </span>
        <span className="eyebrow">{t(lang, 'success.eyebrow', { reference: order.reference })}</span>
        <h1>{t(lang, 'success.title')}</h1>
        <p className="section-lede">{t(lang, 'success.lede')}</p>
        <p className="success__demo">{t(lang, 'success.demo')}</p>

        <div className="success__panel">
          <dl>
            <div>
              <dt>{t(lang, 'success.reference')}</dt>
              <dd>{order.reference}</dd>
            </div>
            <div>
              <dt>{t(lang, 'success.placed')}</dt>
              <dd>{formatDate(order.createdAt, localeOf(lang))}</dd>
            </div>
            <div>
              <dt>{t(lang, 'success.items')}</dt>
              <dd>{order.items.reduce((count, item) => count + item.quantity, 0)}</dd>
            </div>
            <div>
              <dt>{t(lang, 'cart.total')}</dt>
              <dd>{formatPrice(order.total, localeOf(lang))}</dd>
            </div>
            <div>
              <dt>{t(lang, 'success.email')}</dt>
              <dd>{order.customer.email}</dd>
            </div>
          </dl>
        </div>

        <div className="stack-inline">
          <Link href={href(lang, '/shop')} className="btn btn--primary">
            {t(lang, 'success.cta')}
          </Link>
          <Link href={href(lang, '/studio')} className="btn btn--secondary">
            {t(lang, 'nav.createCta')}
          </Link>
        </div>
      </div>
    </div>
  );
}
