"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ui } from "@/lib/ui";
import { PreviewNotice } from "./PreviewNotice";

const DIGITS = 6;
const RESEND_SECONDS = 30;

/** Phone + OTP login. The UI is complete; sending and checking codes needs an SMS/WhatsApp OTP provider and accounts. */
export function LoginView() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState<string[]>(Array(DIGITS).fill(""));
  const [seconds, setSeconds] = useState(0);
  const [note, setNote] = useState("");
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds]);

  function sendCode() {
    // TODO: ask your OTP provider (MSG91, Twilio, Gupshup…) to send a code to +91{phone}.
    setStep("otp");
    setCode(Array(DIGITS).fill(""));
    setSeconds(RESEND_SECONDS);
    setNote("");
    boxes.current[0]?.focus(); // on resend; the first send relies on autoFocus as the boxes mount
  }

  function setDigit(i: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length > 1) {
      // Pasted or autofilled the whole code
      const next = digits.slice(0, DIGITS).split("");
      setCode(Array.from({ length: DIGITS }, (_, k) => next[k] ?? ""));
      boxes.current[Math.min(next.length, DIGITS - 1)]?.focus();
      return;
    }
    setCode((c) => c.map((d, k) => (k === i ? digits : d)));
    if (digits && i < DIGITS - 1) boxes.current[i + 1]?.focus();
  }

  return (
    <section className="mx-auto max-w-[480px] px-4 pt-8 pb-20 sm:pt-12">
      <PreviewNotice>Login isn&apos;t live yet. It switches on once accounts and an OTP provider are connected.</PreviewNotice>

      <span className="inline-block -rotate-3 rounded-full border-2 border-ink bg-sun px-3 py-1 text-sm font-extrabold">No passwords. Just one OTP.</span>
      <h1 className="mt-3 font-display text-5xl leading-[1.05] font-bold tracking-tight">Login or sign up</h1>
      <div className="mt-3 flex flex-wrap gap-2 text-sm font-extrabold">
        <span className="rounded-full border-2 border-ink bg-sky px-3 py-0.5">Track orders</span>
        <span className="rounded-full border-2 border-ink bg-peach px-3 py-0.5">Faster checkout</span>
        <span className="rounded-full border-2 border-ink bg-mint px-3 py-0.5">Club points</span>
      </div>

      <div className={`${ui.card} mt-6 p-5 shadow-[6px_6px_0_#1F2233] sm:p-6`}>
        {step === "phone" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendCode();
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
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  className={ui.input}
                />
              </span>
            </label>
            <button type="submit" className={ui.btnInk}>
              Send code
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // TODO: verify the code with your OTP provider, then start a session.
              setNote("Codes can't be checked yet. Login switches on once accounts are connected.");
            }}
            className="flex flex-col gap-4"
          >
            <p className="text-[15px]">
              Enter the 6-digit code we sent to <strong>+91 {phone}</strong>{" "}
              <button type="button" onClick={() => setStep("phone")} className="font-extrabold underline">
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
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              {seconds > 0 ? (
                <span className="text-muted">
                  Resend code in <strong className="text-ink">0:{String(seconds).padStart(2, "0")}</strong>
                </span>
              ) : (
                <button type="button" onClick={sendCode} className="font-extrabold underline">
                  Resend code
                </button>
              )}
              <button type="button" onClick={sendCode} disabled={seconds > 0} className="font-extrabold underline disabled:no-underline disabled:opacity-50">
                Get it on WhatsApp
              </button>
            </div>
            <button type="submit" disabled={code.some((d) => !d)} className={`${ui.btnInk} disabled:cursor-not-allowed disabled:opacity-50`}>
              Verify &amp; continue
            </button>
            {note ? (
              <p role="status" className="rounded-2xl border-2 border-ink bg-peach px-4 py-2.5 text-sm font-bold">
                {note}
              </p>
            ) : null}
          </form>
        )}
      </div>

      <p className="mt-5 text-center text-[13px] text-muted">
        By continuing you agree to our{" "}
        <Link href="/policies/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/policies/privacy" className="underline">
          Privacy policy
        </Link>
        . We never post or share your number.
      </p>
      <p className="mt-6 rounded-2xl border-[2.5px] border-dashed border-ink p-4 text-center">
        Just browsing?{" "}
        <Link href="/shop" className="font-extrabold underline">
          Keep shopping as a guest
        </Link>
      </p>
    </section>
  );
}
