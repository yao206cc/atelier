import type { CartItem } from '@/domain/models';

export const FREE_SHIPPING_THRESHOLD = 10000;
export const STANDARD_SHIPPING = 495;

export interface CartTotals {
  subtotal: number;
  shipping: number;
  total: number;
  itemCount: number;
}

/** Preview pricing only — the mock server is not a payment authority. */
export function cartTotals(items: CartItem[]): CartTotals {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  return { subtotal, shipping, total: subtotal + shipping, itemCount };
}

export function unitPriceFor(basePrice: number, variantDelta: number, frameDelta = 0): number {
  return basePrice + variantDelta + frameDelta;
}
