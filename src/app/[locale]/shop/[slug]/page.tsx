import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { addToCart } from '@/app/actions';
import { findProduct } from '@/application/catalog';
import { metadataFor } from '@/application/seo';
import { ArtworkImage } from '@/components/artwork/ArtworkImage';
import { formatPrice } from '@/domain/format';
import { href, localeOf, t, toLang, type Lang } from '@/i18n';
import { productDemoParams } from '@/infrastructure/catalog/products';
import { readSession } from '@/infrastructure/session/session';
import type { Product } from '@/domain/models';

export function generateMetadata({ params }: { params: { locale: string; slug: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: `/shop/${params.slug}`, titleKey: 'shop.eyebrow', descriptionKey: 'shop.lede' });
}

export default function ProductPage({ params }: { params: { locale: string; slug: string } }) {
  const lang: Lang = toLang(params.locale);
  const product: Product | undefined = findProduct(lang, params.slug);
  if (!product) notFound();

  const session = readSession();
  const project = session.project;
  const version = project?.versions.find((item) => item.id === project.selectedVersionId);
  const personalised = Boolean(version);
  const previewParams = version?.params ?? productDemoParams(product);
  const previewImage = personalised ? project?.materials[0]?.url : product.demoImage;
  const lowest = Math.min(...product.variants.map((variant) => product.basePrice + variant.priceDelta));

  return (
    <div className="container page">
      <Link href={href(lang, '/shop')} className="back-link">
        ← {t(lang, 'common.backToShop')}
      </Link>

      <div className="product-detail">
        <div className="product-detail__media">
          <div className={`artwork-frame${product.preview === 'framed' ? ' artwork-frame--framed' : ''}`}>
            {personalised ? (
              <ArtworkImage params={previewParams} sourceImage={previewImage} />
            ) : (
              <ArtworkImage params={previewParams} sourceImage={previewImage} />
            )}
          </div>
          <div className="product-detail__caption">
            <span>{t(lang, 'product.previewCaption')}</span>
            <span>{product.materials}</span>
          </div>
        </div>

        <div className="product-detail__panel">
          <span className="eyebrow">{t(lang, `category.${product.category}`)}</span>
          <h1>{product.name}</h1>
          <p className="product-detail__lede">{product.shortDescription}</p>
          <p className="product-detail__price">{formatPrice(lowest, localeOf(lang))}</p>

          <div className={`badge badge--demo${personalised ? '' : ' badge--muted'}`}>
            {personalised ? t(lang, 'product.personalised') : t(lang, 'demo.artwork')}
          </div>
          {!personalised && (
            <p className="inline-warning">
              {t(lang, 'product.demoNote')}{' '}
              <Link href={href(lang, '/studio')}>{t(lang, 'product.demoLink')}</Link>
            </p>
          )}

          <form action={addToCart.bind(null, lang)} className="product-form">
            <input type="hidden" name="slug" value={product.slug} />

            <fieldset className="field-group">
              <legend className="field__label">{t(lang, 'product.size')}</legend>
              {product.variants.map((variant, index) => (
                <label className="option-row" key={variant.id}>
                  <input type="radio" name="variantId" value={variant.id} defaultChecked={index === 0} />
                  <span className="option-row__label">{variant.label}</span>
                  <span className="option-row__hint">{variant.description}</span>
                  <span className="option-row__price">
                    {formatPrice(product.basePrice + variant.priceDelta, localeOf(lang))}
                  </span>
                </label>
              ))}
            </fieldset>

            {product.frameOptions && product.frameOptions.length > 0 && (
              <fieldset className="field-group">
                <legend className="field__label">{t(lang, 'product.frame')}</legend>
                <div className="frame-row">
                  {product.frameOptions.map((frame, index) => (
                    <label className="frame-chip" key={frame.id}>
                      <input type="radio" name="frameOptionId" value={frame.id} defaultChecked={index === 0} />
                      <span className="frame-chip__swatch" style={{ background: frame.swatch }} />
                      <span>{frame.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <label className="field">
              <span className="field__label">{t(lang, 'product.quantity')}</span>
              <select name="quantity" defaultValue="1" className="input">
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <button type="submit" className="btn btn--primary btn--block">
              {t(lang, 'product.addToBasket')}
            </button>
          </form>

          <p className="product-detail__note">{t(lang, 'product.checkoutNote')}</p>

          <div className="accordions">
            <details open>
              <summary>{t(lang, 'product.details')}</summary>
              <ul>
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </details>
            <details>
              <summary>{t(lang, 'product.materials')}</summary>
              <p>{product.materials}</p>
            </details>
            <details>
              <summary>{t(lang, 'product.shipping')}</summary>
              <p>{product.leadTime}</p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
