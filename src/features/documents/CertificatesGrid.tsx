"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import type { BatchDocRecord } from "@/server/queries";

const ACCENT_CYCLE = [
  "text-sky-400",
  "text-rose-400",
  "text-amber-400",
  "text-emerald-400",
  "text-indigo-soft",
];

/* Exact indigopeptides.in/certificates 3-column dark navy glass COA card grid with per-category colored status numerals */
export function CertificatesGrid({ documents }: { documents: BatchDocRecord[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (d) =>
        d.batchCode.toLowerCase().includes(q) ||
        d.productName.toLowerCase().includes(q) ||
        d.shortCode.toLowerCase().includes(q) ||
        d.categoryName.toLowerCase().includes(q)
    );
  }, [documents, query]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="glass-pill flex w-full max-w-md items-center gap-2 rounded-full px-4 py-2">
          <Search className="h-4 w-4 shrink-0 text-indigo-muted" aria-hidden="true" />
          <label htmlFor="nl-coa-search" className="sr-only">Search a compound or batch code</label>
          <input
            id="nl-coa-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a standard or batch code…"
            className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-indigo-muted focus:outline-none"
          />
        </div>
        <p className="font-mono text-xs text-indigo-muted tabular-nums">
          {filtered.length} {filtered.length === 1 ? "certificate" : "certificates"} indexed
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <p className="font-sans text-2xl font-bold text-white">No matching batch code</p>
          <p className="mt-2 text-xs text-indigo-muted">Try another lot code or submit a copy request below.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc, idx) => {
            const accent =
              doc.status === "missing"
                ? "text-amber-400"
                : doc.status === "archived"
                  ? "text-indigo-muted"
                  : ACCENT_CYCLE[idx % ACCENT_CYCLE.length]!;
            const headline =
              doc.status === "available"
                ? "PDF READY"
                : doc.status === "archived"
                  ? "ARCHIVED"
                  : "PENDING";

            return (
              <article
                key={doc.id}
                className="glass-card flex h-full flex-col justify-between gap-6 rounded-xl p-6 transition-all hover:border-indigo-soft/50"
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="font-mono text-xs uppercase tracking-widest text-indigo-muted">
                      {doc.categoryName} · {doc.shortCode}
                    </p>
                    <h2 className="font-sans text-base font-bold text-white">
                      {doc.productName}
                    </h2>
                  </div>

                  <div>
                    <p className={`font-sans text-2xl font-bold tracking-tight ${accent}`}>
                      {headline}
                    </p>
                    <p className="font-mono text-xs uppercase tracking-widest text-indigo-muted">
                      Sample Record Status
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 border-t border-rule pt-4 text-xs">
                    <div>
                      <dt className="text-indigo-muted">Batch</dt>
                      <dd className="font-mono font-semibold text-white">{doc.batchCode}</dd>
                    </div>
                    <div>
                      <dt className="text-indigo-muted">Issued</dt>
                      <dd className="font-mono text-white tabular-nums">{doc.issuedDate}</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-rule pt-4 text-xs">
                  <Link
                    href={`/certificates/${doc.productSlug}`}
                    className="font-semibold text-white underline underline-offset-4 hover:text-indigo-soft"
                  >
                    See the certificate
                  </Link>
                  {doc.status === "available" ? (
                    <a
                      href={`/api/documents/${doc.id}/pdf`}
                      className="inline-flex items-center gap-1 font-mono text-indigo-soft hover:text-white"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      PDF
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
