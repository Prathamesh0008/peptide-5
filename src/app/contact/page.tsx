import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { ContactFormClient } from "@/features/forms/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Contact" }]} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-indigo">
            Local Demo Desk
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-indigo sm:text-4xl">
            Contact & callback
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-indigo-muted">
            Submissions persist inside SQLite and generate confirmation previews in <code className="font-mono">storage/outbox/</code>. No external email or WhatsApp message is dispatched in demo mode.
          </p>
          <dl className="mt-6 space-y-3 border-t border-rule pt-6 text-sm">
            <div>
              <dt className="font-mono text-[11px] uppercase text-indigo-muted">Inbox</dt>
              <dd className="font-medium text-indigo">{siteConfig.contact.emailValue}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase text-indigo-muted">Location</dt>
              <dd className="font-medium text-indigo">{siteConfig.contact.city}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase text-indigo-muted">Phone / WhatsApp</dt>
              <dd className="text-indigo-muted">{siteConfig.contact.phoneLabel}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase text-indigo-muted">Hours</dt>
              <dd className="text-indigo">{siteConfig.contact.hours}</dd>
            </div>
          </dl>
        </div>
        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>
      </div>
    </section>
  );
}
