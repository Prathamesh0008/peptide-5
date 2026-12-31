"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProviders";
import { siteConfig } from "@/config/site";
import { CartDrawer } from "./CartDrawer";

function useCutoffLabel(): string {
  const [label, setLabel] = useState("Demo dispatch cutoff: 17:00 IST");
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
      const target = new Date(ist);
      target.setHours(17, 0, 0, 0);
      if (ist >= target) target.setDate(target.getDate() + 1);
      const diff = Math.max(0, Math.floor((target.getTime() - ist.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      setLabel(`Simulated cutoff in ${h}h ${m}m · Free demo ship ≥ ₹12,000`);
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return label;
}

/* Royal-indigo announcement ribbon + minimal sticky dark glass header matching indigopeptides.in */
export function SiteHeader() {
  const pathname = usePathname();
  const { itemCount, setCartOpen, user } = useStore();
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const mobileOpen = openAtPath === pathname;
  const cutoff = useCutoffLabel();

  return (
    <>
      <div className="bg-indigo-brand text-white">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span className="truncate font-mono text-xs uppercase tracking-widest">
            {siteConfig.demoBadge}
          </span>
          <span className="hidden shrink-0 font-mono text-xs text-white/90 md:inline tabular-nums">
            {cutoff}
          </span>
        </div>
      </div>

      <header className="glass-nav sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-brand font-serif text-base font-bold text-white">
              N
            </span>
            <span className="font-sans text-base font-bold tracking-widest text-indigo">
              {siteConfig.wordmark}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            {siteConfig.nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-base font-medium transition-colors ${active ? "text-indigo-soft" : "text-ink-muted hover:text-indigo"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/search" aria-label="Search standards" className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-indigo hover:border-indigo-soft">
              <Search className="h-4 w-4" />
            </Link>
            <Link href={user ? "/account" : "/account/login"} aria-label="Account" className="glass-pill hidden h-10 w-10 items-center justify-center rounded-full text-indigo hover:border-indigo-soft sm:flex">
              <User className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart (${itemCount})`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-indigo px-4 text-xs font-semibold text-paper transition-colors hover:bg-indigo-soft"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">Cart {itemCount}</span>
            </button>
            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-label="Toggle menu"
              onClick={() => setOpenAtPath((c) => (c === pathname ? null : pathname))}
              className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-indigo lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <nav aria-label="Mobile" className="absolute inset-x-0 top-full z-50 border-b border-rule bg-paper p-6 shadow-2xl lg:hidden">
            <ul className="divide-y divide-rule">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpenAtPath(null)} className="block py-4 text-base font-medium text-indigo">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li><Link href="/account" onClick={() => setOpenAtPath(null)} className="block py-4 text-base text-ink-muted">Account</Link></li>
              <li><Link href="/track-order" onClick={() => setOpenAtPath(null)} className="block py-4 text-base text-ink-muted">Track Order</Link></li>
            </ul>
          </nav>
        ) : null}
      </header>
      <CartDrawer />
    </>
  );
}
