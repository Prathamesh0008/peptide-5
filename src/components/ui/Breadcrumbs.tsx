import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">
        <li><Link href="/" className="hover:text-indigo hover:underline">Ledger</Link></li>
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="flex items-center gap-2">
            <ChevronRight className="h-3 w-3 opacity-60" aria-hidden="true" />
            {item.href ? <Link href={item.href} className="hover:text-indigo hover:underline">{item.label}</Link> : <span className="font-semibold text-indigo" aria-current="page">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
