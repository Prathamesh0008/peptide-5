import type { Metadata } from "next";
import { Accordion } from "@/components/ui/Accordion";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { faqGroups } from "@/content/site-content";

export const metadata: Metadata = {
  title: "FAQ",
};

export default function FaqPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "FAQ" }]} />
      <h1 className="font-serif text-2xl font-semibold text-indigo sm:text-5xl">
        Frequently asked questions
      </h1>
      <p className="mt-2 mb-10 text-base text-indigo-muted">
        Clear answers covering demo scope, INR pricing, watermarked PDFs and order tracking.
      </p>
      <div className="space-y-10">
        {faqGroups.map((group) => (
          <div key={group.id}>
            <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-indigo">
              {group.label}
            </h2>
            <Accordion items={group.items} idPrefix={`faq-${group.id}`} />
          </div>
        ))}
      </div>
    </section>
  );
}
