"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Diamond, Menu, Search, User, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProviders";
import { siteConfig } from "@/config/site";
import { CartDrawer } from "./CartDrawer";

function useCutoffLabel(): string {
  const [label, setLabel] = useState("Order by 3 pm IST for next-day dispatch · Free delivery across India");
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
      const target = new Date(ist);
      target.setHours(15, 0, 0, 0);
      if (ist >= target) target.setDate(target.getDate() + 1);
      const diff = Math.max(0, Math.floor((target.getTime() - ist.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      setLabel(`Order in ${h}h ${m}m and it ships tomorrow · Free delivery ₹12,000+`);
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return label;
}

/* Royal-blue announcement bar + minimal sticky dark glass header matching indigopeptides.in */
export function SiteHeader() {
  const pathname = usePathname();
  const { itemCount, setCartOpen, user } = useStore();
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const mobileOpen = openAtPath === pathname;
  const cutoff = useCutoffLabel();

  return (
    <>
      <div className="bg-indigo-brand text-white">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-center px-4 text-center sm:px-6 lg:px-8">
          <span className="truncate font-sans text-xs font-semibold tracking-wide tabular-nums">
            {cutoff}
          </span>
        </div>
      </div>

      <header className="glass-nav sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-white">
              <Diamond className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-sans text-base font-bold tracking-[0.16em] text-white">
              {siteConfig.wordmark}
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
              {siteConfig.nav.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-xs font-medium transition-colors ${active ? "text-white font-semibold" : "text-indigo-muted hover:text-white"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/search"
                aria-label="Search standards"
                className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:border-white/50"
              >
                <Search className="h-4 w-4" />
              </Link>
              <Link
                href={user ? "/account" : "/account/login"}
                aria-label="Account"
                className="glass-pill hidden h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:border-white/50 sm:flex"
              >
                <User className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Open cart (${itemCount})`}
                className="inline-flex h-8 items-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-paper transition-colors hover:bg-indigo-soft"
              >
                <span className="tabular-nums">Cart {itemCount}</span>
              </button>
              <button
                type="button"
                aria-expanded={mobileOpen}
                aria-label="Toggle menu"
                onClick={() => setOpenAtPath((c) => (c === pathname ? null : pathname))}
                className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-white lg:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen ? (
          <nav aria-label="Mobile" className="absolute inset-x-0 top-full z-50 border-b border-rule bg-paper p-6 shadow-2xl lg:hidden">
            <ul className="divide-y divide-rule">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpenAtPath(null)} className="block py-4 text-base font-medium text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li><Link href="/tools/pack-calculator" onClick={() => setOpenAtPath(null)} className="block py-4 text-base text-indigo-muted">Pack Pricing</Link></li>
              <li><Link href="/account" onClick={() => setOpenAtPath(null)} className="block py-4 text-base text-indigo-muted">Account</Link></li>
              <li><Link href="/track-order" onClick={() => setOpenAtPath(null)} className="block py-4 text-base text-indigo-muted">Track Order</Link></li>
            </ul>
          </nav>
        ) : null}
      </header>
      <CartDrawer />
    </>
  );
}
