"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { callBackend, type Failure } from "@/lib/backend";
import { endSession, redirectToLogin, sessionToken } from "@/lib/session";

export type Saved = { ok: true } | Failure;
export type ProfileInput = { name: string; email: string };
export type AddressInput = Record<"name" | "phone" | "line1" | "line2" | "city" | "state" | "pin", string>;

/** Logs this browser out: the backend deletes the session, and the cookie goes too. */
export async function logout() {
  const token = await endSession();
  // If the backend can't be reached, the cookie is gone anyway and the session runs out on its own.
  if (token) await callBackend("POST", "/auth/logout", { headers: { authorization: `Bearer ${token}` }, timeoutMs: 5_000 });
  redirect("/");
}

/** Saves the profile. Both fields are optional: an empty one is cleared. */
export async function saveProfile({ name, email }: ProfileInput): Promise<Saved> {
  return save("PATCH", "/me", "/account/profile", { name: text(name) || null, email: text(email) || null });
}

/** Saves a new address (`id` null) or changes one. */
export async function saveAddress(id: number | null, a: AddressInput): Promise<Saved> {
  const body = {
    name: text(a.name),
    phone: text(a.phone),
    line1: text(a.line1),
    line2: text(a.line2) || null,
    city: text(a.city),
    state: text(a.state),
    pin: text(a.pin),
  };
  return id === null ? save("POST", "/me/addresses", ADDRESSES, body) : save("PUT", addressPath(id), ADDRESSES, body);
}

export async function makeDefaultAddress(id: number): Promise<Saved> {
  return save("PUT", `${addressPath(id)}/default`, ADDRESSES);
}

export async function deleteAddress(id: number): Promise<Saved> {
  return save("DELETE", addressPath(id), ADDRESSES);
}

const ADDRESSES = "/account/addresses";

/** One change as the logged-in customer; on success the page shows the new data. */
async function save(method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, page: string, body?: object): Promise<Saved> {
  const token = await sessionToken();
  if (!token) redirectToLogin(page);
  const res = await callBackend(method, path, { body, headers: { authorization: `Bearer ${token}` } });
  if (!res.ok) {
    if (res.status === 401) redirectToLogin(page);
    return res;
  }
  refresh();
  return { ok: true };
}

// Anyone can call a server action with anything, whatever the types say: the id goes into the
// backend's address, so it must be a plain number, and the fields must be text.
function addressPath(id: number) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Not an address id");
  return `/me/addresses/${id}`;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
