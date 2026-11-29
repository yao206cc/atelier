import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { placeOrder } from '@/app/actions';
import { metadataFor } from '@/application/seo';
import { cartTotals } from '@/application/commerce';
import { formatPrice } from '@/domain/format';
import { href, localeOf, t, toLang, type Lang } from '@/i18n';
import { PRODUCTS } from '@/infrastructure/catalog/products';
import { readSession } from '@/infrastructure/session/session';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/checkout', titleKey: 'checkout.title', descriptionKey: 'checkout.lede' });
}

export default function CheckoutPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  const lang: Lang = toLang(params.locale);
  const items = readSession().cart;
  if (items.length === 0) redirect(href(lang, '/cart'));
  const totals = cartTotals(items);

  return (
    <div className="page container">
      <header className="shop-head">
        <span className="eyebrow">{t(lang, 'checkout.eyebrow')}</span>
        <h1>{t(lang, 'checkout.title')}</h1>
        <p className="section-lede">{t(lang, 'checkout.lede')}</p>
      </header>

      <form action={placeOrder.bind(null, lang)} className="checkout-grid">
        <section className="checkout-section">
          <h2>{t(lang, 'checkout.contact')}</h2>
          {searchParams.error === 'fields' && (
            <p className="inline-warning" role="alert">
              {t(lang, 'checkout.checkFields')}
            </p>
          )}
          <div className="form-grid">
            <label className="field form-grid--full">
              <span className="field__label">{t(lang, 'checkout.name')}</span>
              <input className="input" name="name" required autoComplete="name" />
            </label>
            <label className="field form-grid--full">
              <span className="field__label">{t(lang, 'checkout.email')}</span>
              <input className="input" name="email" type="email" required autoComplete="email" />
            </label>
            <label className="field form-grid--full">
              <span className="field__label">{t(lang, 'checkout.address1')}</span>
              <input className="input" name="address" required autoComplete="street-address" />
            </label>
            <label className="field form-grid--full">
              <span className="field__label">{t(lang, 'checkout.address2')}</span>
              <input className="input" name="address2" autoComplete="address-line2" />
            </label>
            <label className="field">
              <span className="field__label">{t(lang, 'checkout.city')}</span>
              <input className="input" name="city" required autoComplete="address-level2" />
            </label>
            <label className="field">
              <span className="field__label">{t(lang, 'checkout.postcode')}</span>
              <input className="input" name="postcode" required autoComplete="postal-code" />
            </label>
          </div>

          <p className="small muted">{t(lang, 'checkout.ukOnly')}</p>
          <p className="small muted">{t(lang, 'checkout.paymentNote')}</p>

          <button type="submit" className="btn btn--primary btn--block">
            {t(lang, 'checkout.submit')}
          </button>
          <Link href={href(lang, '/cart')} className="btn btn--ghost btn--sm btn--block">
            {t(lang, 'checkout.back')}
          </Link>
        </section>

        <aside className="checkout-section">
          <h2>{t(lang, 'checkout.order')}</h2>
          {items.map((item) => {
            const product = PRODUCTS.find((entry) => entry.id === item.productId);
            return (
              <div className="order-line" key={item.id}>
                <span className="order-line__text">
                  {product?.name ?? item.productId} × {item.quantity}
                  <span className="order-line__meta">{item.artwork?.title ?? t(lang, 'demo.artwork')}</span>
                </span>
                <span className="tabular">{formatPrice(item.unitPrice * item.quantity, localeOf(lang))}</span>
              </div>
            );
          })}

          <div className="summary__row">
            <span>{t(lang, 'cart.subtotal')}</span>
            <span className="tabular">{formatPrice(totals.subtotal, localeOf(lang))}</span>
          </div>
          <div className="summary__row">
            <span>{t(lang, 'cart.shipping')}</span>
            <span className="tabular">
              {totals.shipping === 0 ? t(lang, 'cart.free') : formatPrice(totals.shipping, localeOf(lang))}
            </span>
          </div>
          <div className="summary__row summary__row--total">
            <span>{t(lang, 'cart.total')}</span>
            <span className="tabular">{formatPrice(totals.total, localeOf(lang))}</span>
          </div>
          <p className="small muted">{t(lang, 'cart.note')}</p>
        </aside>
      </form>
    </div>
  );
}
