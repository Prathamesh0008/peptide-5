"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProviders";
import { siteConfig } from "@/config/site";
import { CartDrawer } from "./CartDrawer";

export function SiteHeader() {
  const pathname = usePathname();
  const { itemCount, setCartOpen, user } = useStore();
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const mobileOpen = openAtPath === pathname;

  return (
    <>
      <div className="bg-indigo text-paper">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] sm:px-6">
          <span className="truncate">{siteConfig.demoBadge}</span>
          <span className="hidden shrink-0 text-lilac md:inline">Research-use demo · INR · No dosing advice</span>
        </div>
      </div>

      {/* Centred broadsheet masthead with fine double rules */}
      <header className="border-b border-rule bg-paper">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-rule">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-expanded={mobileOpen}
                aria-label="Toggle menu"
                onClick={() => setOpenAtPath((c) => (c === pathname ? null : pathname))}
                className="flex h-9 w-9 items-center justify-center border border-rule text-indigo lg:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <Link href="/search" aria-label="Search ledger" className="inline-flex h-9 items-center gap-1.5 px-2 text-xs text-ink-muted hover:text-indigo">
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline font-mono uppercase tracking-wider text-[11px]">Search</span>
              </Link>
            </div>

            <Link href="/" className="text-center whitespace-nowrap">
              <span className="block font-serif text-xl font-semibold tracking-[0.16em] text-indigo sm:text-3xl lg:text-4xl">
                {siteConfig.wordmark}
              </span>
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.26em] text-ink-muted sm:block">
                Analytical Standards · Demo Ledger
              </span>
            </Link>

            <div className="flex items-center justify-end gap-2">
              <Link href={user ? "/account" : "/account/login"} aria-label="Account" className="hidden h-9 w-9 items-center justify-center text-indigo hover:text-indigo-soft sm:flex">
                <User className="h-[18px] w-[18px]" />
              </Link>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Open cart (${itemCount})`}
                className="inline-flex h-9 items-center gap-2 border border-indigo bg-lilac px-3 font-mono text-xs font-semibold text-indigo hover:bg-indigo hover:text-paper transition-colors"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">{itemCount}</span>
              </button>
            </div>
          </div>

          <nav aria-label="Primary" className="hidden h-11 items-center justify-center gap-8 lg:flex">
            {siteConfig.nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${active ? "font-semibold text-indigo underline underline-offset-8" : "text-ink-muted hover:text-indigo"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {mobileOpen ? (
            <nav aria-label="Mobile" className="border-t border-rule py-3 lg:hidden">
              <ul className="divide-y divide-rule">
                {siteConfig.nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => setOpenAtPath(null)} className="block py-2.5 font-mono text-xs uppercase tracking-wider text-indigo">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li><Link href="/account" onClick={() => setOpenAtPath(null)} className="block py-2.5 font-mono text-xs uppercase tracking-wider text-ink-muted">Account</Link></li>
                <li><Link href="/track-order" onClick={() => setOpenAtPath(null)} className="block py-2.5 font-mono text-xs uppercase tracking-wider text-ink-muted">Track Order</Link></li>
              </ul>
            </nav>
          ) : null}
        </div>
      </header>
      <CartDrawer />
    </>
  );
}
