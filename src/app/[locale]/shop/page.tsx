import type { Metadata } from 'next';
import Link from 'next/link';
import { listProducts } from '@/application/catalog';
import { metadataFor } from '@/application/seo';
import { ProductCard } from '@/components/product/ProductCard';
import { formatPrice } from '@/domain/format';
import { href, localeOf, t, toLang, type Lang } from '@/i18n';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = toLang(params.locale);
  return metadataFor({ lang, path: '/shop', titleKey: 'shop.eyebrow', descriptionKey: 'shop.lede' });
}

export default function ShopPage({ params }: { params: { locale: string } }) {
  const lang: Lang = toLang(params.locale);
  const products = listProducts(lang);
  const cheapest = Math.min(...products.map((product) => product.basePrice));

  return (
    <div className="container page">
      <header className="page-head">
        <span className="eyebrow">{t(lang, 'shop.eyebrow')}</span>
        <h1>{t(lang, 'shop.title')}</h1>
        <p className="section-lede">{t(lang, 'shop.lede')}</p>
        <p className="small muted">
          {t(lang, 'shop.from', { price: formatPrice(cheapest, localeOf(lang)) })}
        </p>
      </header>

      <div className="shop-grid">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} lang={lang} index={index} />
        ))}
      </div>

      <div className="shop-cta">
        <Link href={href(lang, '/studio')} className="link-arrow">
          {t(lang, 'nav.createCta')} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
