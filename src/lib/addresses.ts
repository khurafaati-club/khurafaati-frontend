import "server-only";
import { backendUrl } from "./backend";
import { redirectToLogin, sessionToken } from "./session";

export type Address = {
  id: number;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pin: string;
  isDefault: boolean;
};
export type AddressBook = { items: Address[]; limit: number; states: string[] };

/** The customer's saved addresses (default first), how many they may save, and the states to offer. */
export async function getAddressBook(): Promise<AddressBook> {
  const url = backendUrl("/me/addresses");
  const token = await sessionToken();
  if (!url || !token) redirectToLogin("/account/addresses");

  const res = await fetch(url, {
    headers: { authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
  });
  if (res.status === 401) redirectToLogin("/account/addresses");
  if (!res.ok) throw new Error(`Account API answered ${res.status} for GET /me/addresses`);
  return (await res.json()) as AddressBook;
}
