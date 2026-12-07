"use client";

import { useSyncExternalStore } from "react";
import type { Size } from "./products";

/**
 * A tiny cart kept in the browser (localStorage). It is enough for browsing
 * and the cart page; swap it for Shopify's cart or your backend at checkout.
 */
export type CartLine = { slug: string; size: Size; qty: number };

const KEY = "khurafaati-cart-v1";
const EMPTY: CartLine[] = [];
let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    lines = Array.isArray(parsed) ? (parsed as CartLine[]) : EMPTY;
  } catch {
    lines = EMPTY;
  }
}

function commit(next: CartLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage may be unavailable (private mode); the cart still works for this visit */
  }
  listeners.forEach((l) => l());
}

export const cart = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  snapshot() {
    load();
    return lines;
  },
  add(slug: string, size: Size, qty = 1) {
    load();
    const found = lines.find((l) => l.slug === slug && l.size === size);
    commit(
      found
        ? lines.map((l) => (l === found ? { ...l, qty: l.qty + qty } : l))
        : [...lines, { slug, size, qty }],
    );
  },
  setQty(slug: string, size: Size, qty: number) {
    load();
    commit(
      qty <= 0
        ? lines.filter((l) => !(l.slug === slug && l.size === size))
        : lines.map((l) => (l.slug === slug && l.size === size ? { ...l, qty } : l)),
    );
  },
  remove(slug: string, size: Size) {
    cart.setQty(slug, size, 0);
  },
};

export function useCart() {
  return useSyncExternalStore(cart.subscribe, cart.snapshot, () => EMPTY);
}

export function useCartCount() {
  return useCart().reduce((n, l) => n + l.qty, 0);
}
