import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Contact us",
  description: "WhatsApp, email or message Khurafaati. Business details and grievance officer.",
};

export default function ContactPage() {
  const { contact, business, grievance } = site;
  return (
    <section className={`${ui.page} flex flex-col gap-10 pt-10 pb-20 lg:pt-14`}>
      <div>
        <h1 className={ui.h1}>Talk to us</h1>
        <p className="mt-2 text-lg text-muted">Real humans, mild nonsense. We&apos;re around {contact.hours}.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <a href={contact.whatsappUrl} className="lift flex flex-col gap-1 rounded-3xl border-[2.5px] border-ink bg-mint p-6">
          <strong className="text-sm">WhatsApp · fastest</strong>
          <span className="font-display text-2xl font-bold break-words">{contact.whatsapp}</span>
          <span className="text-muted">Replies in about {contact.replyTime}</span>
        </a>
        <a href={`mailto:${contact.email}`} className="lift flex flex-col gap-1 rounded-3xl border-[2.5px] border-ink bg-sky p-6">
          <strong className="text-sm">Email</strong>
          <span className="font-display text-2xl font-bold break-words">{contact.email}</span>
          <span className="text-muted">Replies within [24] hours</span>
        </a>
        <a href={site.instagram.url} className="lift flex flex-col gap-1 rounded-3xl border-[2.5px] border-ink bg-peach p-6">
          <strong className="text-sm">Instagram DM</strong>
          <span className="font-display text-2xl font-bold break-words">{site.instagram.handle}</span>
          <span className="text-muted">For collabs and memes</span>
        </a>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ContactForm />
        <aside className="flex flex-col gap-5">
          <div className={`${ui.card} p-6`}>
            <h2 className="mb-3 font-display text-2xl font-bold">Business details</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
              <dt className="font-extrabold">Legal name</dt>
              <dd className="text-muted">{business.legalName}</dd>
              <dt className="font-extrabold">Address</dt>
              <dd className="text-muted">{business.address}</dd>
              <dt className="font-extrabold">GSTIN</dt>
              <dd className="text-muted">{business.gstin}</dd>
            </dl>
          </div>
          <div id="grievance" className="scroll-mt-6 rounded-3xl border-[2.5px] border-ink bg-[#FFF6DA] p-6">
            <h2 className="mb-3 font-display text-2xl font-bold">Grievance officer</h2>
            <p>
              <strong>{grievance.name}</strong>, {grievance.designation}
              <br />
              {grievance.email} · {grievance.phone}
            </p>
            <p className="mt-3 text-sm text-muted">
              We acknowledge every complaint within 48 hours and resolve it within one month, as the Consumer Protection (E-Commerce) Rules, 2020 require.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
