"use client";

import { useState } from "react";
import { openMail } from "@/lib/mail";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

const TOPICS = ["Where is my order?", "Exchange or return", "Payment or refund", "Bulk or custom order", "Something else"];

export function ContactForm() {
  const [opened, setOpened] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const topic = new FormData(e.currentTarget).get("Topic");
        openMail(site.contact.email, `Khurafaati: ${topic}`, e.currentTarget);
        setOpened(true);
      }}
      className={`${ui.card} grid gap-4 p-6 shadow-[8px_8px_0_#1F2233] sm:grid-cols-2 sm:p-7`}
    >
      <h2 className="font-display text-3xl font-bold sm:col-span-2">Send us a message</h2>
      <label className={ui.label}>
        Name
        <input name="Name" autoComplete="name" required className={ui.input} />
      </label>
      <label className={ui.label}>
        Phone or email
        <input name="Reply to" required className={ui.input} />
      </label>
      <label className={ui.label}>
        Order ID (optional)
        <input name="Order ID" placeholder="KH…" className={ui.input} />
      </label>
      <label className={ui.label}>
        Topic
        <select name="Topic" className={ui.input}>
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className={`${ui.label} sm:col-span-2`}>
        Message
        <textarea name="Message" rows={5} required className={`${ui.input} py-3`} />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className={ui.btnSun}>
          Send message
        </button>
        <span className="text-sm text-muted">Opens your email app. Attach photos there if something arrived damaged.</span>
      </div>
      {opened ? (
        <p role="status" className="rounded-2xl border-2 border-ink bg-mint px-4 py-3 font-bold sm:col-span-2">
          Your email app should open with the message ready. No email app? Write to {site.contact.email} or WhatsApp {site.contact.whatsapp}.
        </p>
      ) : null}
    </form>
  );
}
