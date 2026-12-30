"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronDown, ChevronUp, Download, FileWarning, Search } from "lucide-react";
import { MOTION, gsap, useGSAP, usePrefersReducedMotion } from "@/lib/motion";
import type { BatchDocRecord } from "@/server/queries";

export function BatchLookupSection({
  documents,
  compact = false,
}: {
  documents: BatchDocRecord[];
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  const trimmed = query.trim();
  const q = trimmed.toLowerCase();
  const matches = q
    ? documents.filter(
        (d) =>
          d.batchCode.toLowerCase().includes(q) ||
          d.productName.toLowerCase().includes(q) ||
          d.shortCode.toLowerCase().includes(q)
      )
    : compact
      ? documents.slice(0, 4)
      : documents;

  useGSAP(
    () => {
      if (prefersReduced || !previewRef.current || !expandedId) return;
      gsap.fromTo(
        previewRef.current,
        { opacity: 0.4, y: -6 },
        { opacity: 1, y: 0, duration: 0.34, ease: MOTION.easeOut, clearProps: "transform,opacity" }
      );
    },
    { scope: previewRef, dependencies: [expandedId, prefersReduced] }
  );

  return (
    <div className="space-y-4">
      <div className="border border-indigo bg-white p-3 sm:p-4">
        <label htmlFor={compact ? "hero-batch-lookup" : "cert-batch-lookup"} className="block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          Batch & Certificate Lookup (Product or Lot ID)
        </label>
        <div className="relative mt-2 flex items-center gap-2">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" aria-hidden="true" />
          <input
            id={compact ? "hero-batch-lookup" : "cert-batch-lookup"}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setExpandedId(null);
            }}
            placeholder="Try NLA-2601-A or NL-101"
            className="w-full border border-rule bg-paper py-2.5 pl-9 pr-3 font-mono text-sm text-indigo"
          />
          {query ? (
            <button
              type="button"
              onClick={() => { setQuery(""); setExpandedId(null); }}
              className="border border-rule px-3 py-2.5 font-mono text-xs text-ink-muted hover:text-indigo"
            >
              Clear
            </button>
          ) : null}
        </div>
        {!query ? (
          <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-[10px]">
            <span className="text-ink-muted">Examples:</span>
            {["NLA-2601-A", "NLA-2602-B", "NLA-2608-P", "UNKNOWN-99"].map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setQuery(ex);
                  const found = documents.find((d) => d.batchCode === ex);
                  setExpandedId(found?.id ?? null);
                }}
                className="border border-rule bg-lilac/60 px-2 py-0.5 text-indigo hover:border-indigo"
              >
                {ex}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Results ledger */}
      {matches.length === 0 ? (
        <div role="status" className="border border-amber-700/35 bg-amber-50 p-5 text-sm text-amber-950">
          <p className="font-semibold">No batch record matched &ldquo;{trimmed}&rdquo;.</p>
          <p className="mt-1 text-xs">
            Unknown identifiers are handled honestly without displaying placeholder certificates. Check the code or submit a batch lookup enquiry on{" "}
            <Link href="/certificates#request" className="font-semibold underline underline-offset-4">
              /certificates
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="divide-y divide-rule border border-rule bg-white">
          {matches.map((doc) => {
            const isExpanded = expandedId === doc.id;
            return (
              <div key={doc.id}>
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-lilac/35">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-indigo tabular-nums">
                        {doc.batchCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          doc.status === "available"
                            ? "bg-lilac text-indigo border border-indigo/25"
                            : doc.status === "missing"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-paper text-ink-muted border border-rule"
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>
                    <p className="mt-0.5 font-serif text-lg text-indigo leading-snug">
                      {doc.productName}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`batch-preview-${doc.id}`}
                    onClick={() => setExpandedId(isExpanded ? null : doc.id)}
                    className="inline-flex items-center gap-1.5 border border-indigo bg-paper px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo hover:bg-indigo hover:text-paper transition-colors"
                  >
                    <span>{isExpanded ? "Hide preview" : "Preview record"}</span>
                    {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {isExpanded ? (
                  <div
                    ref={previewRef}
                    id={`batch-preview-${doc.id}`}
                    className="border-t border-rule bg-lilac/40 p-5"
                  >
                    <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-ink-muted">Batch Code</dt>
                        <dd className="mt-0.5 font-mono font-bold text-indigo">{doc.batchCode}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-ink-muted">Sample Field</dt>
                        <dd className="mt-0.5 font-semibold text-indigo tabular-nums">{doc.purityDemoValue}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-ink-muted">Method Note</dt>
                        <dd className="mt-0.5 text-indigo">{doc.identityMethod}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-ink-muted">Sample Date</dt>
                        <dd className="mt-0.5 font-mono text-indigo tabular-nums">{doc.issuedDate}</dd>
                      </div>
                    </dl>
                    <p className="mt-3 text-xs leading-relaxed text-ink-muted">{doc.summary}</p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {doc.status === "available" ? (
                        <>
                          <a
                            href={`/api/documents/${doc.id}/pdf`}
                            className="inline-flex items-center gap-1.5 bg-indigo px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-paper hover:bg-indigo-soft"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download Watermarked PDF
                          </a>
                          <a
                            href={`/api/documents/${doc.id}/pdf?inline=1`}
                            target="_blank"
                            rel="noreferrer"
                            className="border border-indigo bg-white px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo"
                          >
                            Open PDF inline
                          </a>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 border border-amber-700/35 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                          <FileWarning className="h-3.5 w-3.5" />
                          No PDF currently attached for this {doc.status} lot.
                        </span>
                      )}
                      <Link
                        href={`/products/${doc.productSlug}`}
                        className="border border-rule bg-white px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-indigo hover:border-indigo"
                      >
                        Go to {doc.shortCode} variant →
                      </Link>
                      <Link
                        href={`/certificates/${doc.productSlug}`}
                        className="px-2 py-2 font-mono text-[11px] underline text-ink-muted hover:text-indigo"
                      >
                        Full record page
                      </Link>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
