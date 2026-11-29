/**
 * Brand configuration.
 * PRD §5.3: the brand name is not final — never hardcode it in components.
 */
export const STUDIO_NAME = 'Atelier';
export const BRAND_LINE = 'Your Memories. Your Story. Your Art.';

export const CURRENCY = 'GBP';

/** Shipping in pence — demo values (PRD §7.6, no live fulfilment). */
export const SHIPPING_FLAT = 495;
export const SHIPPING_FREE_THRESHOLD = 10000;

export const MAX_UPLOAD_MB = 12;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export const NAV_ITEMS = [
  { label: 'Gallery', to: '/gallery' },
  { label: 'Shop', to: '/shop' },
  { label: 'Create', to: '/create' },
  { label: 'My Creations', to: '/my-creations' },
  { label: 'Our Story', to: '/our-story' },
] as const;

export const DEMO_NOTICE =
  'Demo experience — artwork is generated locally by a mock service and checkout does not take payment.';
