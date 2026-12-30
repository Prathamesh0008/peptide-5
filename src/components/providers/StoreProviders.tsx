"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";

export interface CartItemLocal {
  variantId: string; productId: string; productSlug: string; productName: string;
  variantLabel: string; sku: string; imageUrl: string; unitPricePaise: number; qty: number;
}
export interface ClientUser {
  id: string; name: string; email: string; phone: string; institution: string; role: "customer" | "admin";
}
interface CtxVal {
  items: CartItemLocal[]; itemCount: number; subtotalPaise: number;
  cartOpen: boolean; setCartOpen: (o: boolean) => void;
  addItem: (item: Omit<CartItemLocal, "qty">, qty?: number, openDrawer?: boolean) => void;
  updateQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  toast: string | null; notify: (m: string) => void;
  user: ClientUser | null; setUser: (u: ClientUser | null) => void;
  hydrated: boolean;
}

const KEY = `${siteConfig.storagePrefix}_cart`;
const EVT = `${siteConfig.storagePrefix}_store_evt`;
const EMPTY = "[]";
function sub(cb: () => void) { window.addEventListener("storage", cb); window.addEventListener(EVT, cb); return () => { window.removeEventListener("storage", cb); window.removeEventListener(EVT, cb); }; }
function read(): string { try { return window.localStorage.getItem(KEY) ?? EMPTY; } catch { return EMPTY; } }
function write(v: string) { try { window.localStorage.setItem(KEY, v); window.dispatchEvent(new Event(EVT)); } catch { /* ignore */ } }
function parse(raw: string): CartItemLocal[] { try { const p = JSON.parse(raw); return Array.isArray(p) ? p as CartItemLocal[] : []; } catch { return []; } }

const Ctx = createContext<CtxVal | null>(null);

export function StoreProviders({ initialUser, children }: { initialUser: ClientUser | null; children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);
  const raw = useSyncExternalStore(sub, read, () => EMPTY);
  const items = useMemo(() => parse(raw), [raw]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [user, setUser] = useState<ClientUser | null>(initialUser);
  const notify = useCallback((m: string) => setToast(m), []);
  useEffect(() => { if (!toast) return; const t = window.setTimeout(() => setToast(null), 2800); return () => window.clearTimeout(t); }, [toast]);

  const addItem = useCallback((inc: Omit<CartItemLocal, "qty">, qty = 1, openDrawer = true) => {
    const prev = parse(read());
    const idx = prev.findIndex((i) => i.variantId === inc.variantId);
    const next = idx === -1 ? [...prev, { ...inc, qty: Math.max(1, qty) }] : prev.map((e, i) => (i === idx ? { ...e, ...inc, qty: Math.min(50, e.qty + Math.max(1, qty)) } : e));
    write(JSON.stringify(next));
    notify(`Added ${inc.productName} (${inc.variantLabel})`);
    if (openDrawer) setCartOpen(true);
  }, [notify]);
  const updateQty = useCallback((variantId: string, qty: number) => {
    const prev = parse(read());
    write(JSON.stringify(qty <= 0 ? prev.filter((i) => i.variantId !== variantId) : prev.map((i) => (i.variantId === variantId ? { ...i, qty: Math.min(50, Math.floor(qty)) } : i))));
  }, []);
  const removeItem = useCallback((variantId: string) => write(JSON.stringify(parse(read()).filter((i) => i.variantId !== variantId))), []);
  const clearCart = useCallback(() => write(EMPTY), []);
  const itemCount = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  const subtotalPaise = useMemo(() => items.reduce((s, i) => s + i.unitPricePaise * i.qty, 0), [items]);

  const val = useMemo<CtxVal>(() => ({ items, itemCount, subtotalPaise, cartOpen, setCartOpen, addItem, updateQty, removeItem, clearCart, toast, notify, user, setUser, hydrated }), [items, itemCount, subtotalPaise, cartOpen, addItem, updateQty, removeItem, clearCart, toast, notify, user, hydrated]);

  return (
    <Ctx.Provider value={val}>
      {children}
      {toast ? <div role="status" aria-live="polite" className="fixed bottom-4 left-1/2 z-[90] -translate-x-1/2 border border-lilac-deep bg-indigo px-4 py-2 text-xs font-medium text-paper shadow-lg">{toast}</div> : null}
    </Ctx.Provider>
  );
}
export function useStore() { const c = useContext(Ctx); if (!c) throw new Error("useStore must be inside StoreProviders"); return c; }
