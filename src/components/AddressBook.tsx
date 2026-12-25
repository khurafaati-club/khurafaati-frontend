"use client";

import { useState, useTransition } from "react";
import { type AddressInput, deleteAddress, makeDefaultAddress, saveAddress, type Saved } from "@/app/account/actions";
import type { Address, AddressBook as Book } from "@/lib/addresses";
import { reachServer } from "@/lib/reach-server";
import { ui } from "@/lib/ui";
import { Field, TextField } from "./Field";

type Props = Book & { customer: { name: string; phone: string } };

const national = (phone: string) => phone.replace(/^\+91/, "");

/** The saved addresses, with one form at a time open for adding or editing. */
export function AddressBook({ items, limit, states, customer }: Props) {
  const [open, setOpen] = useState<number | "new" | null>(null);
  const [asking, setAsking] = useState<number | null>(null); // the address whose Delete was pressed
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function run(change: () => Promise<Saved>) {
    setError("");
    startTransition(async () => {
      const res = await reachServer(change());
      if (!res.ok) setError(res.message);
      setAsking(null);
    });
  }

  const form = (address?: Address) => (
    <AddressForm
      key={address?.id ?? "new"}
      address={address}
      initial={address ?? { name: customer.name, phone: customer.phone, line1: "", line2: null, city: "", state: "", pin: "" }}
      states={states}
      onClose={() => setOpen(null)}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {error ? (
        <p role="alert" className="rounded-2xl border-2 border-ink bg-peach px-4 py-2.5 text-sm font-bold">
          {error}
        </p>
      ) : null}

      {items.length === 0 && open !== "new" ? (
        <p className="rounded-3xl border-[2.5px] border-dashed border-ink px-5 py-6">No addresses yet. Add one and it becomes your default.</p>
      ) : null}

      <ul aria-label="Saved addresses" className="flex flex-col gap-4 empty:hidden">
        {items.map((a) => (
          <li key={a.id}>
            {open === a.id ? (
              form(a)
            ) : (
              <article aria-label={`${a.name}, ${a.city}`} className={`${ui.card} flex flex-col gap-3 p-5 sm:p-6`}>
                <div className="min-w-0 break-words">
                  <p className="flex flex-wrap items-center gap-2">
                    <strong>{a.name}</strong>
                    {a.isDefault ? <span className={`${ui.chip} bg-mint`}>Default</span> : null}
                  </p>
                  <p>{[a.line1, a.line2].filter(Boolean).join(", ")}</p>
                  <p>
                    {a.city}, {a.state} – {a.pin}
                  </p>
                  <p className="text-muted">+91 {national(a.phone)}</p>
                </div>
                {asking === a.id ? (
                  <div className="flex flex-wrap items-center gap-3 text-sm font-extrabold">
                    Delete this address?
                    <button type="button" disabled={pending} onClick={() => run(() => deleteAddress(a.id))} className="min-h-10 rounded-full border-2 border-ink bg-peach px-4 disabled:opacity-50">
                      Yes, delete
                    </button>
                    <button type="button" disabled={pending} onClick={() => setAsking(null)} className="min-h-10 px-2 underline">
                      Keep it
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-x-5 text-sm font-extrabold">
                    <button type="button" disabled={pending} onClick={() => setOpen(a.id)} className="min-h-10 underline">
                      Edit
                    </button>
                    {a.isDefault ? null : (
                      <button type="button" disabled={pending} onClick={() => run(() => makeDefaultAddress(a.id))} className="min-h-10 underline disabled:opacity-50">
                        Make default
                      </button>
                    )}
                    <button type="button" disabled={pending} onClick={() => setAsking(a.id)} className="min-h-10 underline">
                      Delete
                    </button>
                  </div>
                )}
              </article>
            )}
          </li>
        ))}
      </ul>

      {open === "new" ? (
        form()
      ) : items.length >= limit ? (
        <p className="text-muted">You&apos;ve saved {limit} addresses, the most we keep. Delete one to add another.</p>
      ) : (
        <button type="button" onClick={() => setOpen("new")} className={`${ui.btnInk} self-start`}>
          Add an address
        </button>
      )}
    </div>
  );
}

function AddressForm({ address, initial, states, onClose }: { address?: Address; initial: Omit<Address, "id" | "isDefault">; states: string[]; onClose: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  // onSubmit, not action: React clears an action's form when it's done, even when it failed.
  function submit(form: HTMLFormElement) {
    const input = Object.fromEntries(new FormData(form)) as AddressInput;
    setErrors({});
    setError("");
    startTransition(async () => {
      const res = await reachServer(saveAddress(address?.id ?? null, input));
      if (res.ok) return onClose();
      setErrors(res.fields ?? {});
      setError(res.fields ? "Please fix the marked fields." : res.message);
    });
  }

  return (
    <form
      aria-label={address ? "Edit address" : "New address"}
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
      className={`${ui.card} flex flex-col gap-4 p-5 sm:p-6`}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" name="name" autoComplete="name" required maxLength={80} defaultValue={initial.name} error={errors.name} />
        <TextField label="Mobile number for the courier" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[6-9][0-9]{9}" title="A 10-digit Indian mobile number" maxLength={10} defaultValue={national(initial.phone)} error={errors.phone} />
        <TextField wide label="Flat / house no. and building" name="line1" autoComplete="address-line1" required maxLength={120} defaultValue={initial.line1} error={errors.line1} />
        <TextField wide label="Street, area or landmark (optional)" name="line2" autoComplete="address-line2" maxLength={120} defaultValue={initial.line2 ?? ""} error={errors.line2} />
        <TextField label="PIN code" name="pin" inputMode="numeric" autoComplete="postal-code" required pattern="[1-9][0-9]{5}" title="A 6-digit PIN code" maxLength={6} defaultValue={initial.pin} error={errors.pin} />
        <TextField label="City" name="city" autoComplete="address-level2" required maxLength={60} defaultValue={initial.city} error={errors.city} />
        <Field wide label="State" error={errors.state}>
          <select name="state" autoComplete="address-level1" required defaultValue={initial.state} aria-invalid={errors.state ? true : undefined} className={ui.input}>
            <option value="" disabled>
              Choose a state
            </option>
            {states.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      {error ? (
        <p role="alert" className="rounded-2xl border-2 border-ink bg-peach px-4 py-2.5 text-sm font-bold">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={`${ui.btnInk} disabled:opacity-50`}>
          {pending ? "Saving…" : "Save address"}
        </button>
        <button type="button" disabled={pending} onClick={onClose} className={ui.btnPaper}>
          Cancel
        </button>
      </div>
    </form>
  );
}
