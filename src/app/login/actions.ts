"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { callBackend, type Failure } from "@/lib/backend";
import { safeNext, startSession } from "@/lib/session";

export type CodeSent = { ok: true; requestId: string; resendAfterSeconds: number };

/** Asks the backend to text a login code to +91 `phone`, with the page's reCAPTCHA token. */
export async function sendCode(phone: string, captchaToken?: string): Promise<CodeSent | Failure> {
  const h = await headers();
  // The browser's address and user agent: for the per-network limit and reCAPTCHA's assessment.
  const ip = clientIp(h);
  const res = await callBackend("POST", "/auth/otp", {
    body: captchaToken ? { phone, captchaToken } : { phone },
    headers: { "x-client-ip": ip, "x-client-user-agent": h.get("user-agent") ?? "" },
  });
  if (!res.ok) return res;
  return { ok: true, requestId: String(res.body.requestId), resendAfterSeconds: Number(res.body.resendAfterSeconds) };
}

/**
 * The browser's address, from the header its host vouches for. Vercel sets x-real-ip itself. Google
 * adds the real address at the end of x-forwarded-for; anything before it, and x-real-ip, is
 * whatever the browser claimed. (Behind the load balancer at launch it will be the last but one.)
 */
function clientIp(h: Headers) {
  if (process.env.VERCEL) return h.get("x-real-ip") ?? "";
  return h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
}

/** Checks the code. On success the browser is logged in and sent on to `next`. */
export async function verifyCode(requestId: string, code: string, next: string): Promise<Failure> {
  const userAgent = (await headers()).get("user-agent") ?? "";
  const res = await callBackend("POST", "/auth/otp/verify", {
    body: { requestId, code },
    headers: { "x-client-user-agent": userAgent },
  });
  if (!res.ok) return res;
  await startSession(String(res.body.token));
  redirect(safeNext(next));
}
