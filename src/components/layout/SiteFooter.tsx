import Link from "next/link";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-rule bg-paper text-indigo">
      <div className="ambient-violet pointer-events-none absolute -top-24 left-1/3 h-80 w-80 rounded-full opacity-35" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <p className="font-sans text-2xl font-bold tracking-widest">{siteConfig.wordmark}</p>
            <p className="max-w-xs text-base text-ink-muted">{siteConfig.demoDisclaimer}</p>
            <p className="font-mono text-xs text-ink-muted">{siteConfig.contact.emailValue} · {siteConfig.contact.city}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {siteConfig.footerColumns.map((col) => (
              <div key={col.heading} className="space-y-4">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-soft">{col.heading}</h2>
                <ul className="space-y-2 text-base">
                  {col.links.map((l) => (
                    <li key={l.href}><Link href={l.href} className="text-ink-muted hover:text-indigo">{l.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-rule pt-8 font-mono text-xs text-ink-muted">
          <span>{siteConfig.legalLabel} · Port 3004</span>
          <div className="flex gap-6">
            <Link href="/account" className="hover:text-indigo">Account</Link>
            <Link href="/admin" className="hover:text-indigo">Admin</Link>
            <Link href="/research-use" className="hover:text-indigo">Research-use notice</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
