import type { ArtworkStyle, ArtworkStyleId, GalleryArtwork, Product } from '@/domain/models';
import { localizeGallery, localizeProduct, localizeStyle } from '@/infrastructure/catalog/content';
import { demoArt, artCredit, type DemoArtAsset } from '@/infrastructure/catalog/demo-art';
import { GALLERY_ARTWORKS, getGalleryArtwork } from '@/infrastructure/catalog/gallery';
import { FEATURED_PRODUCTS, PRODUCTS, getProductBySlug } from '@/infrastructure/catalog/products';
import { ARTWORK_STYLES, getArtworkStyle } from '@/infrastructure/catalog/styles';
import type { Lang } from '@/i18n';

/**
 * Catalogue use cases. The presentation layer never touches the repositories
 * directly, so swapping the mock data for a database is a single change here.
 */
export function listProducts(lang: Lang): Product[] {
  return PRODUCTS.map((product) => localizeProduct(product, lang));
}

export function listFeaturedProducts(lang: Lang): Product[] {
  return FEATURED_PRODUCTS.map((product) => localizeProduct(product, lang));
}

export function findProduct(lang: Lang, slug: string | undefined): Product | undefined {
  const product = getProductBySlug(slug);
  return product ? localizeProduct(product, lang) : undefined;
}

export function listGallery(lang: Lang): GalleryArtwork[] {
  return GALLERY_ARTWORKS.map((item) => localizeGallery(item, lang));
}

export function findGalleryArtwork(lang: Lang, id: string | undefined): GalleryArtwork | undefined {
  const artwork = getGalleryArtwork(id);
  return artwork ? localizeGallery(artwork, lang) : undefined;
}

export function listStyles(lang: Lang): ArtworkStyle[] {
  return ARTWORK_STYLES.map((style) => localizeStyle(style, lang));
}

export function findStyle(lang: Lang, id: ArtworkStyleId | undefined): ArtworkStyle {
  return localizeStyle(getArtworkStyle(id), lang);
}

export function demoArtwork(key: string): DemoArtAsset {
  return demoArt(key);
}

export { artCredit };
