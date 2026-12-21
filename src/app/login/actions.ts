"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { backendUrl, safeNext, startSession } from "@/lib/session";

export type Failure = { ok: false; message: string; retryAfterSeconds?: number; attemptsLeft?: number };
export type CodeSent = { ok: true; requestId: string; resendAfterSeconds: number };

/** Asks the backend to text a login code to +91 `phone`, with the page's reCAPTCHA token. */
export async function sendCode(phone: string, captchaToken?: string): Promise<CodeSent | Failure> {
  const h = await headers();
  // The browser's address and user agent: for the per-network limit and reCAPTCHA's assessment.
  // Vercel sets x-real-ip.
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const res = await callBackend(
    "/auth/otp",
    captchaToken ? { phone, captchaToken } : { phone },
    { "x-client-ip": ip, "x-client-user-agent": h.get("user-agent") ?? "" },
  );
  if (!res.ok) return res;
  return { ok: true, requestId: String(res.body.requestId), resendAfterSeconds: Number(res.body.resendAfterSeconds) };
}

/** Checks the code. On success the browser is logged in and sent on to `next`. */
export async function verifyCode(requestId: string, code: string, next: string): Promise<Failure> {
  const userAgent = (await headers()).get("user-agent") ?? "";
  const res = await callBackend("/auth/otp/verify", { requestId, code }, { "x-client-user-agent": userAgent });
  if (!res.ok) return res;
  await startSession(String(res.body.token));
  redirect(safeNext(next));
}

type BackendAnswer = { ok: true; body: Record<string, unknown> } | Failure;

async function callBackend(path: string, body: object, extraHeaders: Record<string, string>): Promise<BackendAnswer> {
  const url = backendUrl(path);
  if (!url) return { ok: false, message: "Login isn't connected on this site yet." };

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...extraHeaders },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return { ok: false, message: "We couldn't reach our server. Please try again." };
  }
  const answer = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (res.ok) return { ok: true, body: answer };

  // The backend's messages are written for customers; a validation error may come as a list.
  const message = Array.isArray(answer.message) ? answer.message[0] : answer.message;
  return {
    ok: false,
    message: typeof message === "string" && res.status < 500 ? message : fallbackMessage(res.status, message),
    retryAfterSeconds: typeof answer.retryAfterSeconds === "number" ? answer.retryAfterSeconds : undefined,
    attemptsLeft: typeof answer.attemptsLeft === "number" ? answer.attemptsLeft : undefined,
  };
}

function fallbackMessage(status: number, message: unknown) {
  // 503s carry a message meant for customers ("Login by SMS isn't switched on yet."); other 5xx don't.
  if (status === 503 && typeof message === "string") return message;
  return "Something went wrong on our side. Please try again.";
}
