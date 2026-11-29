import { SHIPPING_FLAT, SHIPPING_FREE_THRESHOLD } from '../config/site';
import type { CartItem, OrderTotals, Product } from './models';

/** Price authority for the demo storefront, in pence. */
export function unitPriceFor(product: Product, variantId: string, frameOptionId?: string): number {
  const variant = product.variants.find((item) => item.id === variantId) ?? product.variants[0];
  const frame = product.frameOptions?.find((item) => item.id === frameOptionId) ?? product.frameOptions?.[0];
  return product.basePrice + (variant?.priceDelta ?? 0) + (frame?.priceDelta ?? 0);
}

export function cartSubtotal(items: readonly CartItem[]): number {
  return items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
}

export function shippingFor(subtotal: number): number {
  if (subtotal === 0) return 0;
  return subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FLAT;
}

export function computeTotals(items: readonly CartItem[]): OrderTotals {
  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal);
  return { subtotal, shipping, total: subtotal + shipping };
}

export function remainingForFreeShipping(subtotal: number): number {
  return Math.max(0, SHIPPING_FREE_THRESHOLD - subtotal);
}
