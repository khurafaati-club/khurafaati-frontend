import { OAuth2Client } from "google-auth-library";

// Who may tell the shop to refresh its product list: only the backend, proven by a Google ID
// token for its own service account (REVALIDATE_CALLER), made for this purpose (the audience).
// No shared secret to copy around.

const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

type Certs = Parameters<OAuth2Client["verifySignedJwtWithCertsAsync"]>[1];

export function createCallerVerifier(opts: { fetchCerts?: () => Promise<Certs> } = {}) {
  const client = new OAuth2Client();
  // The library caches Google's keys and refreshes them when they rotate.
  const fetchCerts = opts.fetchCerts ?? (async () => (await client.getFederatedSignonCertsAsync()).certs);

  /** True only for a valid, unexpired Google ID token of `caller`, made for `audience`. */
  return async function isAllowed(token: string, { caller, audience }: { caller: string; audience: string }) {
    try {
      const ticket = await client.verifySignedJwtWithCertsAsync(token, await fetchCerts(), audience, GOOGLE_ISSUERS);
      const claims = ticket.getPayload();
      return claims?.email === caller && claims.email_verified === true;
    } catch {
      return false;
    }
  };
}

export const isAllowedRevalidateCaller = createCallerVerifier();
