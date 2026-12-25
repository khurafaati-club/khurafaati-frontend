/**
 * The browser's address: the last entry of x-forwarded-for, which Google adds. Anything before it,
 * and x-real-ip, is whatever the browser claimed. (Behind the load balancer at launch it will be
 * the last but one.)
 */
export function clientIp(h: Headers) {
  return h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
}
