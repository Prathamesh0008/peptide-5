import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { journalArticles } from "@/content/site-content";

export const metadata: Metadata = {
  title: "Journal",
};

export default function JournalPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Journal" }]} />
      <h1 className="font-serif text-2xl font-semibold text-indigo sm:text-5xl">
        Notes & engineering journal
      </h1>
      <p className="mt-2 mb-10 max-w-2xl text-base text-indigo-muted">
        Short operational notes explaining how Nila Assay models lots, pricing, order timelines and sample PDFs.
      </p>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {journalArticles.map((art) => (
          <Link
            key={art.slug}
            href={`/journal/${art.slug}`}
            className="group flex flex-col border border-rule bg-lilac p-6 transition-colors hover:border-indigo"
          >
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-indigo-muted">
              <span className="text-indigo">{art.category}</span>
              <span>{art.publishedAt} · {art.readMinutes} min</span>
            </div>
            <h2 className="mt-4 font-serif text-2xl font-semibold text-indigo group-hover:text-indigo">
              {art.title}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-indigo-muted">
              {art.excerpt}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
