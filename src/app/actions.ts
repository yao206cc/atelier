'use server';

import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ensureSession, cartCountOf, saveOrder, type OrderRecord, type StudioMaterial } from '@/infrastructure/session/session';
import { editVersion, generateOptions } from '@/infrastructure/studio/generator';
import { getProductBySlug } from '@/infrastructure/catalog/products';
import { unitPriceFor } from '@/application/commerce';
import { href, type Lang } from '@/i18n';
import type { CartArtworkSnapshot, StartPoint } from '@/domain/models';

const MAX_UPLOAD = 12 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export async function startStudio(lang: Lang, form: FormData): Promise<void> {
  const startPoint = (text(form, 'startPoint') || 'photo') as StartPoint;
  const { state } = ensureSession();
  state.project = {
    id: `proj_${randomUUID().slice(0, 8)}`,
    title: '',
    story: '',
    materials: [],
    versions: [],
    createdAt: new Date().toISOString(),
  };
  state.project.startPoint = startPoint;
  redirect(href(lang, '/studio/story'));
}

export async function saveStory(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  if (!state.project) redirect(href(lang, '/studio'));

  const title = text(form, 'title');
  const story = text(form, 'story');
  const file = form.get('photo');

  if (file instanceof File && file.size > 0) {
    if (!ALLOWED.includes(file.type)) redirect(`${href(lang, '/studio/story')}?error=type`);
    if (file.size > MAX_UPLOAD) redirect(`${href(lang, '/studio/story')}?error=size`);

    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const name = `${state.project.id}-${Date.now().toString(36)}.${extension}`;
    const directory = join(process.cwd(), 'public', 'uploads');
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, name), Buffer.from(await file.arrayBuffer()));

    const material: StudioMaterial = {
      id: `mat_${randomUUID().slice(0, 8)}`,
      name: file.name.slice(0, 80),
      url: `/uploads/${name}`,
      sizeKb: Math.round(file.size / 1024),
    };
    state.project.materials = [material];
  }

  state.project.title = title;
  state.project.story = story;
  redirect(href(lang, '/studio/style'));
}

export async function chooseStyle(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  if (!state.project) redirect(href(lang, '/studio'));
  const styleId = text(form, 'styleId');
  if (styleId) {
    state.project.styleId = styleId as NonNullable<typeof state.project.styleId>;
    state.project.versions = [];
    state.project.selectedVersionId = undefined;
  }
  redirect(href(lang, '/studio/options'));
}

export async function chooseOption(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  if (!state.project) redirect(href(lang, '/studio'));
  const versionId = text(form, 'versionId');
  if (versionId) state.project.selectedVersionId = versionId;
  redirect(href(lang, '/studio/refine'));
}

/** Regenerates three options from the brief (also used by "start again"). */
export async function regenerateOptions(lang: Lang): Promise<void> {
  const { state } = ensureSession();
  if (!state.project) redirect(href(lang, '/studio'));
  state.project.versions = [];
  state.project.selectedVersionId = undefined;
  redirect(href(lang, '/studio/options'));
}

export async function refineArtwork(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  if (!state.project) redirect(href(lang, '/studio'));
  const request = text(form, 'request');
  if (!request) redirect(`${href(lang, '/studio/refine')}?error=empty`);

  const version = editVersion(state.project, state.project.selectedVersionId, request);
  state.project.versions = [...state.project.versions, version];
  state.project.selectedVersionId = version.id;
  redirect(href(lang, '/studio/refine'));
}

export async function selectVersion(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  if (!state.project) redirect(href(lang, '/studio'));
  const versionId = text(form, 'versionId');
  if (versionId) state.project.selectedVersionId = versionId;
  redirect(href(lang, '/studio/refine'));
}

export async function confirmArtwork(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  if (!state.project) redirect(href(lang, '/studio'));
  state.project.title = text(form, 'title') || state.project.title || 'Untitled piece';
  const caption = text(form, 'caption');
  const selected = state.project.versions.find((version) => version.id === state.project?.selectedVersionId);
  if (selected && caption) {
    selected.params = { ...selected.params, caption: caption.slice(0, 32) };
  }
  redirect(href(lang, '/studio/confirm'));
}

export async function addToCart(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  const slug = text(form, 'slug');
  const product = getProductBySlug(slug);
  if (!product) redirect(href(lang, '/shop'));

  const variantId = text(form, 'variantId') || product.variants[0]?.id;
  const frameOptionId = text(form, 'frameOptionId') || product.frameOptions?.[0]?.id;
  const variant = product.variants.find((item) => item.id === variantId) ?? product.variants[0];
  const frame = product.frameOptions?.find((item) => item.id === frameOptionId);
  const quantity = Math.min(9, Math.max(1, Number(text(form, 'quantity') || '1')));

  let artwork: CartArtworkSnapshot | undefined;
  if (state.project && state.project.selectedVersionId) {
    const version = state.project.versions.find((item) => item.id === state.project?.selectedVersionId);
    if (version) {
      artwork = {
        creationId: state.project.id,
        versionId: version.id,
        versionLabel: version.label,
        title: state.project.title || 'Your piece',
        styleId: state.project.styleId ?? version.params.styleId,
        params: version.params,
        sourceImage: state.project.materials[0]?.url,
      };
    }
  }

  state.cart.push({
    id: `cart_${randomUUID().slice(0, 8)}`,
    productId: product.id,
    variantId: variant?.id ?? 'default',
    frameOptionId: frame?.id,
    quantity,
    unitPrice: unitPriceFor(product.basePrice, variant?.priceDelta ?? 0, frame?.priceDelta ?? 0),
    artwork,
  });

  revalidatePath('/', 'layout');
  redirect(href(lang, '/cart'));
}

export async function updateQuantity(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  const id = text(form, 'id');
  const quantity = Number(text(form, 'quantity') || '1');
  const item = state.cart.find((entry) => entry.id === id);
  if (item) item.quantity = Math.min(9, Math.max(1, quantity));
  revalidatePath('/', 'layout');
  redirect(href(lang, '/cart'));
}

export async function removeItem(lang: Lang, form: FormData): Promise<void> {
  const { state } = ensureSession();
  const id = text(form, 'id');
  state.cart = state.cart.filter((entry) => entry.id !== id);
  revalidatePath('/', 'layout');
  redirect(href(lang, '/cart'));
}

export async function placeOrder(lang: Lang, form: FormData): Promise<void> {
  const required = ['name', 'email', 'address', 'city', 'postcode'];
  const values = Object.fromEntries(required.map((key) => [key, text(form, key)]));
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email ?? '');
  if (required.some((key) => !values[key]) || !validEmail) {
    redirect(`${href(lang, '/checkout')}?error=fields`);
  }
  const { state } = ensureSession();
  if (state.cart.length === 0) redirect(href(lang, '/cart'));

  const reference = `DEMO-${randomUUID().slice(0, 6).toUpperCase()}`;
  const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shipping = subtotal >= 10000 ? 0 : 495;

  const order: OrderRecord = {
    reference,
    createdAt: new Date().toISOString(),
    items: [...state.cart],
    subtotal,
    shipping,
    total: subtotal + shipping,
    customer: {
      name: text(form, 'name'),
      email: text(form, 'email'),
      address: text(form, 'address'),
      city: text(form, 'city'),
      postcode: text(form, 'postcode'),
    },
  };

  saveOrder(order);
  state.cart = [];
  revalidatePath('/', 'layout');
  redirect(href(lang, `/order/${reference}`));
}

export type { StudioMaterial };

/** Number of pieces in the basket, safe to call from server components. */
export async function currentCartCount(): Promise<number> {
  const { readSession } = await import('@/infrastructure/session/session');
  return cartCountOf(readSession().cart);
}

export async function currentOptions(lang: Lang) {
  const { readSession } = await import('@/infrastructure/session/session');
  const { state } = { state: readSession() };
  if (!state.project) return [];
  if (state.project.versions.length === 0) {
    state.project.versions = generateOptions(state.project);
  }
  return state.project.versions;
}
