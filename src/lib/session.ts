import "server-only";
import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { backendUrl } from "./backend";

/**
 * The customer's login lives in the backend's database; this cookie only holds the session's
 * random token. httpOnly, so page scripts can't read it; __Host-, so it's always Secure, on
 * this exact host, for every path. The backend decides how long a session lasts (90 days after
 * the last visit, at most a year), so the cookie simply lives for that year.
 */
export const SESSION_COOKIE = "__Host-kh_session";
const SESSION_COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;
const YEAR_SECONDS = 365 * 24 * 60 * 60;

export type Customer = { phone: string; name: string | null; email: string | null; memberSince: string };

export async function sessionToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/**
 * The logged-in customer, or null. Reads the session cookie, so whatever calls it renders at
 * request time, inside <Suspense>. Asked once per request, however many components call it.
 */
export const getCustomer = cache(async (): Promise<Customer | null> => {
  const token = await sessionToken();
  const url = backendUrl("/me");
  if (!token || !url) return null;

  const res = await fetch(url, {
    headers: { authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Account API answered ${res.status} for GET /me`);
  return (await res.json()) as Customer;
});

/** The logged-in customer; anyone else goes to the login page and comes back after. */
export async function requireCustomer(returnTo: string) {
  return (await getCustomer()) ?? redirectToLogin(returnTo);
}

/** To the login page, and back to `returnTo` after. */
export function redirectToLogin(returnTo: string): never {
  redirect(`/login?next=${encodeURIComponent(returnTo)}`);
}

/**
 * Where to go after logging in: a path on this site only, never another website. Browsers drop
 * tabs and newlines from addresses and read a backslash as "/", so "/%09/evil.example" would
 * leave the site: anything with those characters is refused, and the path is rebuilt from a
 * parsed URL that must stay on this origin.
 */
export function safeNext(next: unknown) {
  const fallback = "/account";
  if (typeof next !== "string" || !next.startsWith("/") || /[\u0000-\u001F\u007F\\]/.test(next)) return fallback;
  const base = "https://shop.invalid";
  let url: URL;
  try {
    url = new URL(next, base);
  } catch {
    return fallback;
  }
  if (url.origin !== base || url.pathname.startsWith("/login")) return fallback;
  // Parsing turns "/.//evil.example" into "//evil.example", which a browser reads as another
  // website: so the rebuilt path is checked again, the way the browser will read it.
  const path = `${url.pathname}${url.search}${url.hash}`;
  return path.startsWith("//") ? fallback : path;
}

/**
 * What the login page needs from the backend: its reCAPTCHA site key, or null when reCAPTCHA is
 * off. Kept for an hour; when the backend can't be asked, null, which isn't kept.
 */
export async function getRecaptchaSiteKey(): Promise<string | null> {
  try {
    return (await fetchLoginSettings()).recaptchaSiteKey;
  } catch {
    return null;
  }
}

async function fetchLoginSettings(): Promise<{ recaptchaSiteKey: string | null }> {
  "use cache";
  cacheLife("hours");
  const url = backendUrl("/auth/settings");
  if (!url) return { recaptchaSiteKey: null };
  const res = await fetch(url, { signal: AbortSignal.timeout(5_000) });
  if (!res.ok) throw new Error(`Account API answered ${res.status} for GET /auth/settings`);
  return (await res.json()) as { recaptchaSiteKey: string | null };
}

export async function startSession(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, { ...SESSION_COOKIE_OPTIONS, maxAge: YEAR_SECONDS });
}

/** Removes the cookie and returns the token it held, so the backend can end the session too. */
export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  // A __Host- cookie can only be replaced by one with the same Secure and Path, so no plain delete().
  store.set(SESSION_COOKIE, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
  return token;
}

/** "+919876543210" → "+91 98765 43210" */
export function formatPhone(phone: string) {
  return phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
}
