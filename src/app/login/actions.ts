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
  // Vercel sets x-real-ip.
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const res = await callBackend("POST", "/auth/otp", {
    body: captchaToken ? { phone, captchaToken } : { phone },
    headers: { "x-client-ip": ip, "x-client-user-agent": h.get("user-agent") ?? "" },
  });
  if (!res.ok) return res;
  return { ok: true, requestId: String(res.body.requestId), resendAfterSeconds: Number(res.body.resendAfterSeconds) };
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
