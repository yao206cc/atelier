import { artworkParams } from './styles';
import { demoArt } from './demo-art';
import type { ArtworkParams, Product, ProductPreviewKind } from '../../domain/models';
import { hashString } from '../../domain/random';

/**
 * Demo catalogue. Prices are indicative and exist only to make the flow real
 * (PRD §7.4). They are not supplier quotes.
 */
const PRODUCT_SPECS: ReadonlyArray<Omit<Product, 'demoImage'>> = [
  {
    id: 'prod_framed_print',
    slug: 'framed-print',
    name: 'Framed Print',
    category: 'art-prints',
    basePrice: 8500,
    shortDescription: 'Archival giclée print, hand-framed in solid wood.',
    description:
      'Your artwork printed on 260gsm archival cotton paper, mounted and framed in a solid wood moulding. Arrives ready to hang.',
    details: [
      '260gsm archival cotton rag paper',
      'Solid wood moulding with 2mm glass',
      'Acid-free 50mm mount',
      'Ready-to-hang hardware included',
    ],
    materials: 'Cotton rag paper, FSC-certified oak or ash, glass',
    leadTime: 'Dispatched in 5–7 working days',
    supportsPersonalization: true,
    preview: 'framed',
    featured: true,
    variants: [
      { id: 'size_a4', label: 'A4 · 21 × 30 cm', description: 'Desk or small wall', priceDelta: -1500 },
      { id: 'size_a3', label: 'A3 · 30 × 42 cm', description: 'Most popular', priceDelta: 0 },
      { id: 'size_a2', label: 'A2 · 42 × 59 cm', description: 'Statement wall', priceDelta: 3500 },
      { id: 'size_a1', label: 'A1 · 59 × 84 cm', description: 'Gallery scale', priceDelta: 8000 },
    ],
    frameOptions: [
      { id: 'frame_oak', label: 'Natural oak', swatch: '#C8A97E', priceDelta: 0 },
      { id: 'frame_black', label: 'Black ash', swatch: '#2C2A26', priceDelta: 1500 },
      { id: 'frame_walnut', label: 'Warm walnut', swatch: '#6E4B33', priceDelta: 2000 },
    ],
  },
  {
    id: 'prod_canvas',
    slug: 'canvas-print',
    name: 'Canvas Print',
    category: 'canvas-art',
    basePrice: 9500,
    shortDescription: 'Gallery-wrapped canvas, stretched on solid pine.',
    description:
      'Your artwork printed on textured poly-cotton canvas and gallery-wrapped around a 38mm pine frame. No frame needed.',
    details: [
      '380gsm textured canvas',
      'Gallery wrap with mirrored edges',
      '38mm FSC pine stretcher bars',
      'Varnish finish, wipe-clean surface',
    ],
    materials: 'Poly-cotton canvas, FSC pine, water-based inks',
    leadTime: 'Dispatched in 5–7 working days',
    supportsPersonalization: true,
    preview: 'canvas',
    featured: true,
    variants: [
      { id: 'size_30x40', label: '30 × 40 cm', description: 'Small', priceDelta: 0 },
      { id: 'size_40x50', label: '40 × 50 cm', description: 'Most popular', priceDelta: 4000 },
      { id: 'size_50x70', label: '50 × 70 cm', description: 'Large wall', priceDelta: 8500 },
    ],
  },
  {
    id: 'prod_art_book',
    slug: 'art-book',
    name: 'Art Book',
    category: 'art-books',
    basePrice: 7500,
    shortDescription: 'Linen-bound book telling the story behind the artwork.',
    description:
      'A linen-bound keepsake book: your artwork, the original photo and the story you shared, printed together on uncoated paper.',
    details: [
      'Linen-bound hardcover, foil-blocked spine',
      '40 pages of 170gsm uncoated paper',
      'Lay-flat binding',
      'Story page set in editorial type',
    ],
    materials: 'Linen board, FSC uncoated paper, foil',
    leadTime: 'Dispatched in 7–10 working days',
    supportsPersonalization: true,
    preview: 'book',
    featured: true,
    variants: [
      { id: 'size_20', label: '20 × 20 cm', description: 'Keepsake', priceDelta: 0 },
      { id: 'size_28', label: '28 × 28 cm', description: 'Coffee table', priceDelta: 2500 },
    ],
  },
  {
    id: 'prod_cushion',
    slug: 'linen-cushion',
    name: 'Linen Cushion',
    category: 'personalized-gifts',
    basePrice: 4500,
    shortDescription: 'Washed linen cushion with a concealed zip.',
    description:
      'Your artwork printed on washed linen, with a feather pad and a concealed zip. A softer way to keep a memory in the room.',
    details: ['Washed 100% linen front', 'Plain linen reverse', 'Concealed zip', 'Feather pad included'],
    materials: 'Washed linen, feather pad',
    leadTime: 'Dispatched in 5–7 working days',
    supportsPersonalization: true,
    preview: 'cushion',
    variants: [
      { id: 'size_45', label: '45 × 45 cm', description: 'Standard', priceDelta: 0 },
      { id: 'size_50', label: '50 × 50 cm', description: 'Large', priceDelta: 800 },
    ],
  },
  {
    id: 'prod_blanket',
    slug: 'woven-blanket',
    name: 'Woven Blanket',
    category: 'personalized-gifts',
    basePrice: 11000,
    shortDescription: 'Soft cotton throw, woven with your artwork.',
    description:
      'A cotton throw woven with your artwork in muted, yarn-dyed colour. Made to be used, not just displayed.',
    details: ['100% cotton, yarn dyed', 'Hand-knotted fringe', 'Machine washable at 30°C', 'Gift boxed'],
    materials: 'Cotton, yarn dye',
    leadTime: 'Dispatched in 7–10 working days',
    supportsPersonalization: true,
    preview: 'blanket',
    variants: [
      { id: 'size_130', label: '130 × 170 cm', description: 'Throw', priceDelta: 0 },
      { id: 'size_150', label: '150 × 200 cm', description: 'Bed', priceDelta: 3000 },
    ],
  },
  {
    id: 'prod_gift_set',
    slug: 'gift-set',
    name: 'Gift Set',
    category: 'personalized-gifts',
    basePrice: 13500,
    shortDescription: 'Framed print, art book and card in one box.',
    description:
      'The complete gesture: an A3 framed print, the matching art book and a handwritten card, presented in a linen-bound box.',
    details: ['A3 framed print (oak)', 'Art book, 20 × 20 cm', 'Letterpress card and envelope', 'Linen keepsake box'],
    materials: 'Cotton rag paper, oak, linen, board',
    leadTime: 'Dispatched in 7–10 working days',
    supportsPersonalization: true,
    preview: 'framed',
    variants: [
      { id: 'set_standard', label: 'Classic set', description: 'Print, book, card', priceDelta: 0 },
      { id: 'set_deluxe', label: 'Deluxe set', description: 'A2 print, book, blanket', priceDelta: 4500 },
    ],
  },
];

const DEMO_IMAGE_BY_ID: Record<string, string> = {
  prod_framed_print: demoArt('love').file,
  prod_canvas: demoArt('sea').file,
  prod_art_book: demoArt('interior').file,
  prod_cushion: demoArt('pet').file,
  prod_blanket: demoArt('horse').file,
  prod_gift_set: demoArt('family').file,
};

export const PRODUCTS: readonly Product[] = PRODUCT_SPECS.map((product) => ({
  ...product,
  demoImage: DEMO_IMAGE_BY_ID[product.id] ?? demoArt('hero').file,
}));

export function getProductBySlug(slug: string | undefined): Product | undefined {  return PRODUCTS.find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function getVariantsOf(product: Product | undefined): Product['variants'] {
  return product?.variants ?? [];
}

export function findVariant(product: Product, variantId: string) {
  return product.variants.find((variant) => variant.id === variantId) ?? product.variants[0];
}

export function findFrame(product: Product, frameOptionId: string | undefined) {
  if (!product.frameOptions) return undefined;
  return product.frameOptions.find((frame) => frame.id === frameOptionId) ?? product.frameOptions[0];
}

export const FEATURED_PRODUCTS = PRODUCTS.filter((product) => product.featured);

const DEMO_STYLE_BY_PREVIEW: Record<ProductPreviewKind, ArtworkParams['styleId']> = {
  framed: 'classic-painting',
  canvas: 'watercolor',
  book: 'vintage-editorial',
  cushion: 'minimalist-illustration',
  blanket: 'classic-painting',
};

/** Deterministic demo artwork so product imagery is never a random photo. */
export function productDemoParams(product: Product): ArtworkParams {
  return artworkParams(DEMO_STYLE_BY_PREVIEW[product.preview], hashString(product.id) % 90000, {
    composition: 0.44,
  });
}
