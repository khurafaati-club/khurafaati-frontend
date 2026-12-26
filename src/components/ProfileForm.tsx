"use client";

import { useState, useTransition } from "react";
import { saveProfile } from "@/app/account/actions";
import { reachServer } from "@/lib/reach-server";
import { ui } from "@/lib/ui";
import { useHydrated } from "@/lib/use-hydrated";
import { TextField } from "./Field";

export function ProfileForm({ phone, name, email }: { phone: string; name: string; email: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const hydrated = useHydrated();

  // onSubmit, not action: React clears an action's form when it's done, even when it failed.
  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    setErrors({});
    setNote(null);
    startTransition(async () => {
      const res = await reachServer(saveProfile({ name: String(data.get("name")), email: String(data.get("email")) }));
      setErrors((!res.ok && res.fields) || {});
      setNote(res.ok ? { ok: true, text: "Saved." } : { ok: false, text: res.fields ? "Please fix the marked fields." : res.message });
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
      className={`${ui.card} flex min-w-0 flex-col gap-4 p-5 sm:p-6`}
    >
      <p>
        <span className="block text-sm font-extrabold">Mobile number</span>
        {phone} <span className="text-sm text-muted">· this is how you log in, so it can&apos;t be changed here</span>
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Name" name="name" autoComplete="name" maxLength={80} defaultValue={name} error={errors.name} />
        <TextField label="Email (optional)" name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" defaultValue={email} error={errors.email} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={!hydrated || pending} className={`${ui.btnInk} disabled:opacity-50`}>
          {pending ? "Saving…" : "Save"}
        </button>
        {note ? (
          <p role={note.ok ? "status" : "alert"} className={`rounded-2xl border-2 border-ink px-4 py-2 text-sm font-bold ${note.ok ? "bg-mint" : "bg-peach"}`}>
            {note.text}
          </p>
        ) : null}
      </div>
    </form>
  );
}
