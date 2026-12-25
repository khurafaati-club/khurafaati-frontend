import type { ComponentProps, ReactNode } from "react";
import { ui } from "@/lib/ui";

/** A labelled input (or select) with the backend's complaint about it, if any, right below. */
export function Field({ label, error, wide, children }: { label: string; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`${ui.label} ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      {children}
      {error ? <span className="font-bold text-[#B3261E]">{error}</span> : null}
    </label>
  );
}

export function TextField({ label, error, wide, ...input }: { label: string; error?: string; wide?: boolean } & ComponentProps<"input">) {
  return (
    <Field label={label} error={error} wide={wide}>
      <input {...input} aria-invalid={error ? true : undefined} className={ui.input} />
    </Field>
  );
}
