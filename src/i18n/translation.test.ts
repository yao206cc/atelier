import { describe, expect, it } from 'vitest';
import { en } from './en';
import { zh } from './zh';
import { localizedUrl, splitLocale, translate, type MessageKey } from './translation';
import { href } from './index';

const keys = Object.keys(en) as MessageKey[];

describe('dictionaries', () => {
  it('have exactly the same key set', () => {
    expect(Object.keys(zh).sort()).toEqual([...keys].sort());
  });

  it('have no empty strings', () => {
    for (const key of keys) {
      expect(en[key].trim().length, `en ${key}`).toBeGreaterThan(0);
      expect(zh[key].trim().length, `zh ${key}`).toBeGreaterThan(0);
    }
  });

  it('use the same placeholders on both sides', () => {
    const placeholders = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    for (const key of keys) {
      expect(placeholders(zh[key]), `${key} placeholders`).toEqual(placeholders(en[key]));
    }
  });
});

describe('translate', () => {
  it('interpolates named variables', () => {
    expect(translate('en', 'checkout.eyebrow')).toBe('Checkout');
    expect(translate('zh', 'cart.freeHint', { amount: '£30' })).toContain('£30');
  });

  it('leaves unknown variables untouched', () => {
    expect(translate('en', 'cart.freeHint', {})).toContain('{amount}');
  });
});

describe('locale routing', () => {
  it('keeps English at the root and prefixes Chinese', () => {
    expect(localizedUrl('en', '/shop')).toBe('/shop');
    expect(localizedUrl('zh', '/shop')).toBe('/zh/shop');
    expect(localizedUrl('zh', '/')).toBe('/zh');
  });

  it('splits the prefix back off', () => {
    expect(splitLocale('/zh/gallery/gal_waited')).toEqual({ lang: 'zh', path: '/gallery/gal_waited' });
    expect(splitLocale('/gallery')).toEqual({ lang: 'en', path: '/gallery' });
    expect(splitLocale('/zh')).toEqual({ lang: 'zh', path: '/' });
  });

  it('builds hrefs for both languages', () => {
    expect(href('en', '/cart')).toBe('/cart');
    expect(href('zh', '/cart')).toBe('/zh/cart');
  });
});
