import { describe, expect, it } from 'vitest';
import { cartTotals, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, unitPriceFor } from './commerce';
import type { CartItem } from '@/domain/models';

function item(price: number, quantity = 1): CartItem {
  return {
    id: `cart_${price}_${quantity}`,
    productId: 'prod_framed_print',
    variantId: 'size_a3',
    quantity,
    unitPrice: price,
  };
}

describe('cartTotals', () => {
  it('adds a flat delivery fee below the threshold', () => {
    const totals = cartTotals([item(7000)]);
    expect(totals.subtotal).toBe(7000);
    expect(totals.shipping).toBe(STANDARD_SHIPPING);
    expect(totals.total).toBe(7000 + STANDARD_SHIPPING);
  });

  it('ships free at the threshold', () => {
    const totals = cartTotals([item(FREE_SHIPPING_THRESHOLD)]);
    expect(totals.shipping).toBe(0);
    expect(totals.total).toBe(FREE_SHIPPING_THRESHOLD);
  });

  it('counts quantities and multiplies line prices', () => {
    const totals = cartTotals([item(4000, 2), item(1000, 3)]);
    expect(totals.subtotal).toBe(11000);
    expect(totals.itemCount).toBe(5);
    expect(totals.shipping).toBe(0);
  });

  it('never charges delivery on an empty basket', () => {
    expect(cartTotals([])).toEqual({ subtotal: 0, shipping: 0, total: 0, itemCount: 0 });
  });
});

describe('unitPriceFor', () => {
  it('adds variant and frame deltas to the base price', () => {
    expect(unitPriceFor(8500, 1500)).toBe(10000);
    expect(unitPriceFor(8500, 1500, 2200)).toBe(12200);
  });
});
