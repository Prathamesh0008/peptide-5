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
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="nl-gate-title">
      <div className="w-full max-w-md border border-indigo bg-paper p-8 shadow-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">{siteConfig.noticeGate.eyebrow}</p>
        <h2 id="nl-gate-title" className="mt-2 font-serif text-2xl text-indigo">{status === "declined" ? siteConfig.noticeGate.declineHeading : siteConfig.noticeGate.title}</h2>
        <p className="mt-4 text-base text-ink-muted">{status === "declined" ? siteConfig.noticeGate.declineBody : siteConfig.noticeGate.body}</p>
        {status === "declined" ? (
          <button type="button" onClick={() => setGate("open")} className="mt-6 w-full bg-indigo py-2 text-base text-paper">Review notice</button>
        ) : (
          <div className="mt-6 flex gap-4">
            <button ref={ref} type="button" onClick={() => setGate("accepted")} className="flex-1 bg-indigo py-2 text-base text-paper">{siteConfig.noticeGate.confirmLabel}</button>
            <button type="button" onClick={() => setGate("declined")} className="border border-rule px-4 py-2 text-base text-indigo">{siteConfig.noticeGate.declineLabel}</button>
          </div>
        )}
        <p className="mt-4 text-xs text-ink-muted"><Link href="/research-use" onClick={() => setGate("accepted")} className="underline">Research-use notice</Link></p>
      </div>
    </div>
  );
}
