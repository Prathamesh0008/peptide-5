import Link from "next/link";
import { Diamond } from "lucide-react";
import { siteConfig } from "@/config/site";

/* Minimalist 4-column Indigo-layout dark footer */
export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-rule bg-paper text-white">
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-2">
              <Diamond className="h-4 w-4 text-indigo-soft" aria-hidden="true" />
              <span className="font-sans text-base font-bold tracking-[0.18em] text-white">
                {siteConfig.wordmark}
              </span>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-indigo-muted">
              {siteConfig.demoDisclaimer}
            </p>
            <p className="font-mono text-xs text-indigo-muted">
              {siteConfig.contact.emailValue}
            </p>
            <p className="font-mono text-xs text-indigo-muted">
              {siteConfig.contact.city}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {siteConfig.footerColumns.map((col) => (
              <div key={col.heading} className="space-y-4">
                <h2 className="font-sans text-xs font-bold text-white">{col.heading}</h2>
                <ul className="space-y-2 text-xs">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-indigo-muted transition-colors hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-8 text-xs text-indigo-muted">
          <span>{siteConfig.legalLabel}</span>
          <span>For laboratory research preview only.</span>
        </div>
      </div>
    </footer>
  );
}
