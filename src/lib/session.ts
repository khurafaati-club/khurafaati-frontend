import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

/**
 * The customer's login lives in the backend's database; this cookie only holds the session's
 * random token. httpOnly, so page scripts can't read it; __Host-, so it's always Secure, on
 * this exact host, for every path. The backend decides how long a session lasts (90 days after
 * the last visit, at most a year), so the cookie simply lives for that year.
 */
export const SESSION_COOKIE = "__Host-kh_session";
const SESSION_COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;
const YEAR_SECONDS = 365 * 24 * 60 * 60;

export type Customer = { phone: string; memberSince: string };

/** The backend's address. CATALOG_API_URL was named when the API only served products. */
export function backendUrl(path: string) {
  const base = process.env.CATALOG_API_URL;
  return base ? `${base.replace(/\/$/, "")}${path}` : null;
}

/**
 * The logged-in customer, or null. Reads the session cookie, so whatever calls it renders at
 * request time, inside <Suspense>. Asked once per request, however many components call it.
 */
export const getCustomer = cache(async (): Promise<Customer | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const url = backendUrl("/me");
  if (!token || !url) return null;

  const res = await fetch(url, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Account API answered ${res.status} for GET /me`);
  return (await res.json()) as Customer;
});

/** The logged-in customer; anyone else goes to the login page and comes back after. */
export async function requireCustomer(returnTo: string) {
  const customer = await getCustomer();
  if (!customer) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return customer;
}

/** Where to go after logging in: a path on this site only, never another website. */
export function safeNext(next: unknown) {
  if (typeof next !== "string" || !/^\/(?![/\\])/.test(next) || next.includes("\\") || next.startsWith("/login")) {
    return "/account";
  }
  return next;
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
