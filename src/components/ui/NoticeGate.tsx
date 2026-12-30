"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";

type GateState = "checking" | "open" | "accepted" | "declined";
const EVT = `${siteConfig.storagePrefix}_gate`;
function sub(cb: () => void) { window.addEventListener("storage", cb); window.addEventListener(EVT, cb); return () => { window.removeEventListener("storage", cb); window.removeEventListener(EVT, cb); }; }
function snap(): GateState { try { const v = window.localStorage.getItem(siteConfig.noticeGate.storageKey); return v === "accepted" ? "accepted" : v === "declined" ? "declined" : "open"; } catch { return "open"; } }

export function NoticeGate() {
  const status = useSyncExternalStore<GateState>(sub, snap, () => "checking");
  const ref = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { if (status === "open") ref.current?.focus(); }, [status]);
  if (status === "checking" || status === "accepted") return null;
  const setGate = (n: "accepted" | "declined" | "open") => {
    try {
      if (n === "open") window.localStorage.removeItem(siteConfig.noticeGate.storageKey);
      else window.localStorage.setItem(siteConfig.noticeGate.storageKey, n);
      window.dispatchEvent(new Event(EVT));
    } catch { /* ignore */ }
  };
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-indigo/70 p-4" role="dialog" aria-modal="true" aria-labelledby="nl-gate-title">
      <div className="w-full max-w-md border border-indigo bg-paper p-7 shadow-2xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">{siteConfig.noticeGate.eyebrow}</p>
        <h2 id="nl-gate-title" className="mt-2 font-serif text-3xl text-indigo">{status === "declined" ? siteConfig.noticeGate.declineHeading : siteConfig.noticeGate.title}</h2>
        <p className="mt-3 text-sm text-ink-muted">{status === "declined" ? siteConfig.noticeGate.declineBody : siteConfig.noticeGate.body}</p>
        {status === "declined" ? (
          <button type="button" onClick={() => setGate("open")} className="mt-5 w-full bg-indigo py-2.5 text-sm text-paper">Review notice</button>
        ) : (
          <div className="mt-5 flex gap-3">
            <button ref={ref} type="button" onClick={() => setGate("accepted")} className="flex-1 bg-indigo py-2.5 text-sm text-paper">{siteConfig.noticeGate.confirmLabel}</button>
            <button type="button" onClick={() => setGate("declined")} className="border border-rule px-4 py-2.5 text-sm text-indigo">{siteConfig.noticeGate.declineLabel}</button>
          </div>
        )}
        <p className="mt-4 text-[11px] text-ink-muted"><Link href="/research-use" onClick={() => setGate("accepted")} className="underline">Research-use notice</Link></p>
      </div>
    </div>
  );
}
