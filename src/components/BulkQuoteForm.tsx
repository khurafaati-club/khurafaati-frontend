"use client";

import { useState } from "react";
import { openMail } from "@/lib/mail";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export function BulkQuoteForm() {
  const [opened, setOpened] = useState(false);

  return (
    <form
      id="quote"
      onSubmit={(e) => {
        e.preventDefault();
        openMail(site.contact.email, "Khurafaati bulk order enquiry", e.currentTarget);
        setOpened(true);
      }}
      className={`${ui.card} grid scroll-mt-6 gap-4 p-6 shadow-[10px_10px_0_#1F2233] sm:grid-cols-2 sm:p-8`}
    >
      <h2 className="font-display text-3xl font-bold sm:col-span-2">Get a free mockup and quote</h2>
      <label className={ui.label}>
        Your name
        <input name="Name" autoComplete="name" required className={ui.input} />
      </label>
      <label className={ui.label}>
        College, company or group
        <input name="Organisation" autoComplete="organization" className={ui.input} />
      </label>
      <label className={ui.label}>
        Phone (WhatsApp)
        <input name="Phone" type="tel" autoComplete="tel" required className={ui.input} />
      </label>
      <label className={ui.label}>
        Email
        <input name="Email" type="email" autoComplete="email" className={ui.input} />
      </label>
      <label className={ui.label}>
        Product
        <select name="Product" className={ui.input}>
          <option>T-shirts</option>
          <option>Hoodies</option>
          <option>Sweatshirts</option>
          <option>A mix</option>
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={ui.label}>
          Quantity
          <input name="Quantity" type="number" min={25} placeholder="25+" required className={ui.input} />
        </label>
        <label className={ui.label}>
          Needed by
          <input name="Needed by" type="date" className={ui.input} />
        </label>
      </div>
      <label className={`${ui.label} sm:col-span-2`}>
        Tell us about it
        <textarea name="Details" rows={4} placeholder="Event, colours, where the print goes…" className={`${ui.input} py-3`} />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className={ui.btnSun}>
          Get my free mockup
        </button>
        <span className="text-sm text-muted">Opens your email app. Attach your logo or sketch there.</span>
      </div>
      {opened ? (
        <p role="status" className="rounded-2xl border-2 border-ink bg-mint px-4 py-3 font-bold sm:col-span-2">
          Your email app should open with the details ready. No email app? WhatsApp {site.contact.whatsapp}.
        </p>
      ) : null}
    </form>
  );
}
