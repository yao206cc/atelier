/**
 * Domain model.
 * Domain types stay independent of UI concerns (AGENTS.md §3.2).
 */

export type ArtworkStyleId =
  | 'classic-painting'
  | 'minimalist-illustration'
  | 'vintage-editorial'
  | 'watercolor';

export type ArtworkBackground = 'cream' | 'sage' | 'clay' | 'ink' | 'sky';

export interface ArtworkStyle {
  id: ArtworkStyleId;
  name: string;
  tagline: string;
  description: string;
  palette: readonly string[];
  defaults: ArtworkParams;
}

export interface ArtworkParams {
  styleId: ArtworkStyleId;
  /** 0 – 1, how warm the colour grade is. */
  warmth: number;
  /** 0 – 1.6 */
  saturation: number;
  /** 0.8 – 1.4 */
  contrast: number;
  /** 0.85 – 1.15 */
  brightness: number;
  /** 0 – 1 paper grain. */
  grain: number;
  /** 0 – 1 corner darkening. */
  vignette: number;
  background: ArtworkBackground;
  /** Deterministic seed for generative composition. */
  seed: number;
  /** 0 – 1 zoom / crop offset. */
  composition: number;
  /** Optional short caption printed with the artwork (date, name…). */
  caption?: string;
}

/** What a refinement request changed, as codes so the UI can localise them. */
export type EditChangeCode =
  | 'warmer'
  | 'cooler'
  | 'minimal'
  | 'painterly'
  | 'vintage'
  | 'backdrop'
  | 'brighter'
  | 'darker'
  | 'composition'
  | 'caption'
  | 'preserved'
  | 'refined';

export interface EditChange {
  code: EditChangeCode;
  value?: string;
}

export interface ArtworkVersion {
  id: string;
  params: ArtworkParams;
  /** Human readable description of what produced this version. */
  promptSummary: string;
  /** Structured summary of an edit, preferred over the raw summary when present. */
  changes?: EditChange[];
  parentVersionId?: string;
  createdAt: string;
  label: string;
}

export type CreationStatus = 'draft' | 'generating' | 'editing' | 'completed';

export interface CreationMaterial {
  id: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
  sizeKb: number;
}

export type StartPoint = 'photo' | 'story' | 'idea';

export interface CreationProject {
  id: string;
  title: string;
  /** Owner of the project — a user id, or "guest" when signed out. */
  ownerId?: string;
  startPoint?: StartPoint;
  materials: CreationMaterial[];
  story: string;
  idea: string;
  styleId?: ArtworkStyleId;
  versions: ArtworkVersion[];
  selectedVersionId?: string;
  favoriteVersionIds: string[];
  status: CreationStatus;
  createdAt: string;
  updatedAt: string;
}

export type ProductCategory =
  | 'art-prints'
  | 'canvas-art'
  | 'art-books'
  | 'personalized-gifts';

export type ProductPreviewKind = 'framed' | 'canvas' | 'book' | 'cushion' | 'blanket';

export interface ProductVariant {
  id: string;
  label: string;
  description: string;
  /** Added to the base price, in pence. */
  priceDelta: number;
}

export interface FrameOption {
  id: string;
  label: string;
  swatch: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  /** Pence, GBP. */
  basePrice: number;
  shortDescription: string;
  description: string;
  details: string[];
  materials: string;
  leadTime: string;
  supportsPersonalization: boolean;
  preview: ProductPreviewKind;
  /** Demo artwork shown on the product before the customer adds their own. */
  demoImage: string;
  variants: ProductVariant[];
  frameOptions?: FrameOption[];
  featured?: boolean;
}

export interface CartArtworkSnapshot {
  creationId: string;
  versionId: string;
  versionLabel?: string;
  title: string;
  styleId: ArtworkStyleId;
  params: ArtworkParams;
  /** Small data URL of the source photo at time of adding (may be absent). */
  sourceImage?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  frameOptionId?: string;
  quantity: number;
  unitPrice: number;
  artwork?: CartArtworkSnapshot;
}

export interface CustomerDetails {
  fullName: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  postcode: string;
  country: string;
}

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  total: number;
}

export type OrderStatus = 'demo-placed';

export interface Order extends OrderTotals {
  id: string;
  reference: string;
  status: OrderStatus;
  demo: true;
  items: CartItem[];
  customer: CustomerDetails;
  createdAt: string;
}

export interface GalleryArtwork {
  id: string;
  title: string;
  subject: 'pet' | 'family' | 'love' | 'travel' | 'memories';
  styleId: ArtworkStyleId;
  story: string;
  params: ArtworkParams;
  /** Public-domain demo image this piece is built from. */
  image: string;
  /** Present when the demo case is built from a photo-like source. */
  sourceLabel: string;
  credit?: string;
}
