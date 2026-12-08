"use client";

import { useSyncExternalStore } from "react";

/**
 * Saved products, kept in the browser (localStorage) like the cart.
 * Move it to customer accounts once login is live.
 */
const KEY = "khurafaati-wishlist-v1";
const EMPTY: string[] = [];
let slugs: string[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    slugs = Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : EMPTY;
  } catch {
    slugs = EMPTY;
  }
}

function commit(next: string[]) {
  slugs = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage may be unavailable (private mode); the wishlist still works for this visit */
  }
  listeners.forEach((l) => l());
}

export const wishlist = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  snapshot() {
    load();
    return slugs;
  },
  toggle(slug: string) {
    load();
    commit(slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [slug, ...slugs]);
  },
  remove(slug: string) {
    load();
    commit(slugs.filter((s) => s !== slug));
  },
};

export function useWishlist() {
  return useSyncExternalStore(wishlist.subscribe, wishlist.snapshot, () => EMPTY);
}
