"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

/* Minimalist full-width Indigo-style hairline FAQ accordion with + / x icons */
export function Accordion({ items, idPrefix = "nl-faq" }: { items: { q: string; a: string }[]; idPrefix?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-rule border-y border-rule">
      {items.map((item, idx) => {
        const isOpen = open === idx;
        return (
          <div key={item.q}>
            <h3>
              <button
                id={`${idPrefix}-b-${idx}`}
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${idPrefix}-p-${idx}`}
                onClick={() => setOpen(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 py-6 text-left font-sans text-base font-bold text-white transition-colors hover:text-indigo-soft"
              >
                <span>{item.q}</span>
                {isOpen ? (
                  <X className="h-4 w-4 shrink-0 text-indigo-soft" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4 shrink-0 text-indigo-muted" aria-hidden="true" />
                )}
              </button>
            </h3>
            <div
              id={`${idPrefix}-p-${idx}`}
              role="region"
              aria-labelledby={`${idPrefix}-b-${idx}`}
              hidden={!isOpen}
              className="max-w-3xl pb-6 text-base leading-relaxed text-indigo-muted"
            >
              {item.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
