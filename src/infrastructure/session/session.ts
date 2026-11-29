import { cookies } from 'next/headers';
import { randomUUID } from 'node:crypto';
import type { CartItem, CreationProject } from '@/domain/models';
import type { StudioMaterial, StudioProject } from '@/domain/studio';

export interface OrderRecord {
  reference: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  customer: {
    name: string;
    email: string;
    address: string;
    city: string;
    postcode: string;
  };
}

export interface SessionState {
  project?: StudioProject;
  cart: CartItem[];
}

const COOKIE = 'pas_sid';

/**
 * State is anchored on `globalThis` rather than a module-level constant: Next's
 * dev server can load this module twice (server actions vs. React Server
 * Components) and hot-reload it, which would otherwise hand the cart a different
 * Map than the action just wrote to.
 */
interface SessionGlobals {
  __pasSessions?: Map<string, SessionState>;
  __pasOrders?: Map<string, OrderRecord>;
}

const globals = globalThis as typeof globalThis & SessionGlobals;
const sessions = (globals.__pasSessions ??= new Map<string, SessionState>());
const orders = (globals.__pasOrders ??= new Map<string, OrderRecord>());

function freshState(): SessionState {
  return { cart: [] };
}

/**
 * Reads the current session without creating one. Safe in server components,
 * where cookies are read-only.
 */
export function readSession(): SessionState {
  const id = cookies().get(COOKIE)?.value;
  if (!id) return freshState();
  const existing = sessions.get(id);
  if (!existing) {
    const created = freshState();
    sessions.set(id, created);
    return created;
  }
  return existing;
}

/**
 * Returns the mutable session state, creating the cookie when needed.
 * Only call from a Server Action or Route Handler.
 */
export function ensureSession(): { id: string; state: SessionState } {
  const store = cookies();
  const existingId = store.get(COOKIE)?.value;
  if (existingId) {
    const state = sessions.get(existingId) ?? freshState();
    sessions.set(existingId, state);
    return { id: existingId, state };
  }
  const id = randomUUID();
  const state = freshState();
  sessions.set(id, state);
  store.set(COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return { id, state };
}

export function cartCountOf(cart: CartItem[]): number {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

export function saveOrder(order: OrderRecord): void {
  orders.set(order.reference, order);
}

export function findOrder(reference: string): OrderRecord | undefined {
  return orders.get(reference);
}

export type { CreationProject, StudioMaterial, StudioProject };
export type { StartPoint } from '@/domain/studio';
