"use client";

import Script from "next/script";
import { useEffect, useRef, useState, useTransition } from "react";
import { sendCode, verifyCode } from "@/app/login/actions";
import { reachServer } from "@/lib/reach-server";
import { ui } from "@/lib/ui";
import { useHydrated } from "@/lib/use-hydrated";

const DIGITS = 6;
const two = (n: number) => String(n).padStart(2, "0");
/** 42 → "0:42", 3700 → "1:01:40": the daily limit can mean a wait of hours. */
const clock = (s: number) => {
  const [h, m] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60)];
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
};

type Grecaptcha = {
  enterprise: { ready(callback: () => void): void; execute(siteKey: string, options: { action: string }): Promise<string> };
};

/** A reCAPTCHA token for "Send code", once Google's script (loaded below) is ready. */
async function recaptchaToken(siteKey: string) {
  for (let waited = 0; !(window as { grecaptcha?: Grecaptcha }).grecaptcha; waited += 100) {
    if (waited >= 5_000) throw new Error("reCAPTCHA didn't load");
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  const { enterprise } = (window as unknown as { grecaptcha: Grecaptcha }).grecaptcha;
  await new Promise<void>((resolve) => enterprise.ready(resolve));
  return enterprise.execute(siteKey, { action: "send_code" });
}

/**
 * Phone + OTP login. Google reCAPTCHA vouches that a person asked (when the backend has it on),
 * the backend texts the code (Message Central) and checks it; on success the server action sets
 * the session cookie and moves on to `next`.
 */
export function LoginForm({ next, recaptchaSiteKey }: { next: string; recaptchaSiteKey: string | null }) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [requestId, setRequestId] = useState("");
  const [code, setCode] = useState<string[]>(Array(DIGITS).fill(""));
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const hydrated = useHydrated();
  const phoneBox = useRef<HTMLInputElement>(null);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds]);

  function requestCode(number: string) {
    setPhone(number);
    setError("");
    startTransition(async () => {
      let token: string | undefined;
      if (recaptchaSiteKey) {
        try {
          token = await recaptchaToken(recaptchaSiteKey);
        } catch {
          setError("We couldn't load the robot check. Please refresh the page and try again.");
          return;
        }
      }
      const res = await reachServer(sendCode(number, token));
      if (!res.ok) {
        setError(res.message);
        if (res.retryAfterSeconds) setSeconds(res.retryAfterSeconds);
        return;
      }
      setRequestId(res.requestId);
      setStep("otp");
      setCode(Array(DIGITS).fill(""));
      setSeconds(res.resendAfterSeconds);
      boxes.current[0]?.focus(); // on resend; the first send relies on autoFocus as the boxes mount
    });
  }

  function checkCode() {
    setError("");
    startTransition(async () => {
      // Only comes back on failure: success redirects.
      const res = await reachServer(verifyCode(requestId, code.join(""), next));
      setError(res.message);
      setCode(Array(DIGITS).fill(""));
      boxes.current[0]?.focus();
    });
  }

  function setDigit(i: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length > 1) {
      // Pasted or autofilled the whole code
      const all = digits.slice(0, DIGITS).split("");
      setCode(Array.from({ length: DIGITS }, (_, k) => all[k] ?? ""));
      boxes.current[Math.min(all.length, DIGITS - 1)]?.focus();
      return;
    }
    setCode((c) => c.map((d, k) => (k === i ? digits : d)));
    if (digits && i < DIGITS - 1) boxes.current[i + 1]?.focus();
  }

  const errorNote = error ? (
    <p role="alert" className="rounded-2xl border-2 border-ink bg-peach px-4 py-2.5 text-sm font-bold">
      {error}
    </p>
  ) : null;

  return (
    <div className={`${ui.card} mt-6 p-5 shadow-[6px_6px_0_#1F2233] sm:p-6`}>
      {recaptchaSiteKey ? <Script src={`https://www.google.com/recaptcha/enterprise.js?render=${recaptchaSiteKey}`} strategy="afterInteractive" /> : null}
      {step === "phone" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            requestCode(phoneBox.current!.value.replace(/\D/g, ""));
          }}
          className="flex flex-col gap-4"
        >
          <label className={ui.label}>
            Mobile number
            <span className="flex items-center gap-2">
              <span className="font-extrabold">+91</span>
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                required
                pattern="[6-9][0-9]{9}"
                title="A 10-digit Indian mobile number"
                maxLength={10}
                // Not a controlled input: a number typed or autofilled before the page's code has
                // loaded would be lost. It's read from the box when "Send code" is pressed.
                ref={phoneBox}
                defaultValue={phone}
                onChange={(e) => {
                  e.target.value = e.target.value.replace(/\D/g, "");
                  // A wait applies to the number it was for; the backend says again if it still applies.
                  setSeconds(0);
                  setError("");
                }}
                className={ui.input}
              />
            </span>
          </label>
          <button type="submit" disabled={!hydrated || pending || seconds > 0} className={`${ui.btnInk} disabled:cursor-not-allowed disabled:opacity-50`}>
            {pending ? "Sending…" : seconds > 0 ? `Try again in ${clock(seconds)}` : "Send code"}
          </button>
          {errorNote}
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            checkCode();
          }}
          className="flex flex-col gap-4"
        >
          <p className="text-[15px]">
            Enter the 6-digit code we sent to <strong>+91 {phone}</strong>{" "}
            <button
              type="button"
              onClick={() => {
                setStep("phone");
                setError("");
              }}
              className="font-extrabold underline"
            >
              Edit
            </button>
          </p>
          <fieldset>
            <legend className="sr-only">One-time code</legend>
            <div className="grid grid-cols-6 gap-2">
              {code.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    boxes.current[i] = el;
                  }}
                  aria-label={`Digit ${i + 1}`}
                  autoFocus={i === 0}
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  value={d}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !d && i > 0) boxes.current[i - 1]?.focus();
                  }}
                  className="h-14 min-w-0 rounded-2xl border-[2.5px] border-ink bg-white text-center font-display text-2xl font-bold focus:border-blue focus:outline-none"
                />
              ))}
            </div>
          </fieldset>
          <div className="text-sm">
            {seconds > 0 ? (
              <span className="text-muted">
                Resend code in <strong className="text-ink">{clock(seconds)}</strong>
              </span>
            ) : (
              <button type="button" onClick={() => requestCode(phone)} disabled={pending} className="font-extrabold underline">
                Resend code
              </button>
            )}
          </div>
          <button type="submit" disabled={pending || code.some((d) => !d)} className={`${ui.btnInk} disabled:cursor-not-allowed disabled:opacity-50`}>
            {pending ? "Checking…" : "Verify & continue"}
          </button>
          {errorNote}
        </form>
      )}
      {recaptchaSiteKey ? (
        // Google's badge is hidden (globals.css), so its required notice goes here instead.
        <p className="mt-4 text-xs text-muted">
          Protected by reCAPTCHA. Google&apos;s{" "}
          <a href="https://policies.google.com/privacy" className="underline">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" className="underline">
            Terms of Service
          </a>{" "}
          apply.
        </p>
      ) : null}
    </div>
  );
}
