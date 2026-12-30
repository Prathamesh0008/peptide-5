import Link from "next/link";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-indigo bg-lilac/70 text-indigo">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-serif text-3xl tracking-[0.14em]">{siteConfig.wordmark}</p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-ink-muted">{siteConfig.demoDisclaimer}</p>
            <p className="mt-4 font-mono text-[11px] text-ink-muted">{siteConfig.contact.emailValue} · {siteConfig.contact.city}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {siteConfig.footerColumns.map((col) => (
              <div key={col.heading}>
                <h2 className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo">{col.heading}</h2>
                <ul className="mt-3 space-y-2 text-xs">
                  {col.links.map((l) => (
                    <li key={l.href}><Link href={l.href} className="text-ink-muted hover:text-indigo hover:underline underline-offset-4">{l.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-rule pt-5 font-mono text-[11px] text-ink-muted">
          <span>{siteConfig.legalLabel} · Port 3004</span>
          <div className="flex gap-4">
            <Link href="/account" className="hover:text-indigo">Account</Link>
            <Link href="/admin" className="hover:text-indigo">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
