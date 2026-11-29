import type { Metadata } from 'next';
import Link from 'next/link';
import { removeItem, updateQuantity } from '@/app/actions';
import { metadataFor } from '@/application/seo';
import { cartTotals, FREE_SHIPPING_THRESHOLD } from '@/application/commerce';
import { ArtworkImage } from '@/components/artwork/ArtworkImage';
import { formatPrice } from '@/domain/format';
import { href, localeOf, t, toLang, type Lang } from '@/i18n';
import { PRODUCTS } from '@/infrastructure/catalog/products';
import { readSession } from '@/infrastructure/session/session';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/cart', titleKey: 'cart.title', descriptionKey: 'cart.note' });
}

export default function CartPage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);
  const items = readSession().cart;
  const totals = cartTotals(items);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);
  const progress = Math.min(100, Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div className="page container">
      <header className="shop-head">
        <span className="eyebrow">{t(lang, 'cart.eyebrow')}</span>
        <h1>{items.length === 0 ? t(lang, 'cart.empty.title') : t(lang, 'cart.title')}</h1>
      </header>

      {items.length === 0 ? (
        <div className="empty">
          <span className="empty__title">{t(lang, 'cart.empty.title')}</span>
          <p className="empty__text">{t(lang, 'cart.empty.body')}</p>
          <div className="cluster">
            <Link href={href(lang, '/studio')} className="btn btn--primary btn--sm">
              {t(lang, 'cart.empty.cta')}
            </Link>
            <Link href={href(lang, '/shop')} className="btn btn--ghost btn--sm">
              {t(lang, 'cart.empty.shop')}
            </Link>
          </div>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => {
              const product = PRODUCTS.find((entry) => entry.id === item.productId);
              return (
                <article className="cart-row" key={item.id}>
                  <div className="cart-row__thumb">
                    {item.artwork ? (
                      <div className="artwork-frame">
                        <ArtworkImage params={item.artwork.params} sourceImage={item.artwork.sourceImage} />
                      </div>
                    ) : (
                      <span className="small muted">{t(lang, 'demo.artwork')}</span>
                    )}
                  </div>

                  <div className="cart-row__body">
                    <span className="cart-row__name">{product?.name ?? item.productId}</span>
                    <span className="cart-row__meta">
                      {product?.variants.find((variant) => variant.id === item.variantId)?.label}
                      {product?.frameOptions?.find((frame) => frame.id === item.frameOptionId)?.label
                        ? ` · ${product.frameOptions.find((frame) => frame.id === item.frameOptionId)?.label}`
                        : ''}
                    </span>
                    <span className="cart-row__art">
                      {t(lang, 'cart.artwork', { title: item.artwork?.title ?? t(lang, 'demo.artwork') })}
                      {item.artwork?.versionLabel ? ` · ${item.artwork.versionLabel}` : ''}
                    </span>
                    <form action={removeItem.bind(null, lang)}>
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="btn btn--quiet">
                        {t(lang, 'cart.remove')}
                      </button>
                    </form>
                  </div>

                  <div className="cart-row__side">
                    <span className="tabular">{formatPrice(item.unitPrice * item.quantity, localeOf(lang))}</span>
                    <form action={updateQuantity.bind(null, lang)} className="qty">
                      <input type="hidden" name="id" value={item.id} />
                      <label className="visually-hidden" htmlFor={`qty-${item.id}`}>
                        {t(lang, 'product.quantity')}
                      </label>
                      <input
                        id={`qty-${item.id}`}
                        className="input input--qty"
                        type="number"
                        name="quantity"
                        min={1}
                        max={9}
                        defaultValue={item.quantity}
                      />
                      <button type="submit" className="btn btn--quiet">
                        {t(lang, 'cart.update')}
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="summary">
            <h2 className="summary__title">{t(lang, 'cart.summary')}</h2>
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

            {remaining > 0 ? (
              <div className="shipping-meter">
                <p className="small muted">{t(lang, 'cart.freeHint', { amount: formatPrice(remaining, localeOf(lang)) })}</p>
                <div className="shipping-meter__bar">
                  <span className="shipping-meter__fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            ) : null}

            <div className="summary__row summary__row--total">
              <span>{t(lang, 'cart.total')}</span>
              <span className="tabular">{formatPrice(totals.total, localeOf(lang))}</span>
            </div>

            <Link href={href(lang, '/checkout')} className="btn btn--primary btn--block">
              {t(lang, 'cart.checkout')}
            </Link>
            <Link href={href(lang, '/shop')} className="btn btn--ghost btn--sm btn--block">
              {t(lang, 'cart.continue')}
            </Link>
            <p className="small muted">{t(lang, 'cart.note')}</p>
          </aside>
        </div>
      )}
    </div>
  );
}
