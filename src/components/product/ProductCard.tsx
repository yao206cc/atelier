import Link from 'next/link';
import type { Product } from '@/domain/models';
import { formatPrice } from '@/domain/format';
import { href, localeOf, type Lang } from '@/i18n';
import { productDemoParams } from '@/infrastructure/catalog/products';
import { ArtworkImage } from '@/components/artwork/ArtworkImage';

export function ProductCard({ product, lang, index }: { product: Product; lang: Lang; index?: number }) {
  return (
    <Link href={href(lang, `/shop/${product.slug}`)} className="product-card">
      <div className="product-card__media">
        <div className="artwork-frame">
          <ArtworkImage params={productDemoParams(product)} sourceImage={product.demoImage} />
        </div>
        {typeof index === 'number' && (
          <span className="product-card__index">Nº {String(index + 1).padStart(2, '0')}</span>
        )}
      </div>
      <div className="product-card__info">
        <span className="product-card__name">{product.name}</span>
        <span className="product-card__price">{formatPrice(product.basePrice, localeOf(lang))}</span>
      </div>
    </Link>
  );
}
