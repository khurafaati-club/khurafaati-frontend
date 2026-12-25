/**
 * The browser's address, from the header its host vouches for. Vercel sets x-real-ip itself. Google
 * adds the real address at the end of x-forwarded-for; anything before it, and x-real-ip, is
 * whatever the browser claimed. (Behind the load balancer at launch it will be the last but one.)
 */
export function clientIp(h: Headers) {
  if (process.env.VERCEL) return h.get("x-real-ip") ?? "";
  return h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
}
