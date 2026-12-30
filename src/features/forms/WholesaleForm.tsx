"use client";

import { useState } from "react";

export function WholesaleForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [qtyNote, setQtyNote] = useState("20+ packs");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "busy" | "ok" | "err"; msg: string }>({ kind: "idle", msg: "" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "busy", msg: "" });
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "contact", name, email, subject: `Wholesale enquiry (${qtyNote})`, message }),
    });
    const d = await res.json();
    setState(res.ok ? { kind: "ok", msg: d.message } : { kind: "err", msg: d.error || "Failed." });
    if (res.ok) setMessage("");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-indigo bg-white p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ws-name" className="block font-mono text-[11px] uppercase text-ink-muted">Name / Institution</label>
          <input id="ws-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label htmlFor="ws-email" className="block font-mono text-[11px] uppercase text-ink-muted">Email</label>
          <input id="ws-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm" />
        </div>
      </div>
      <div>
        <label htmlFor="ws-qty" className="block font-mono text-[11px] uppercase text-ink-muted">Estimated volume</label>
        <input id="ws-qty" value={qtyNote} onChange={(e) => setQtyNote(e.target.value)} className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm" />
      </div>
      <div>
        <label htmlFor="ws-msg" className="block font-mono text-[11px] uppercase text-ink-muted">SKUs / lot requirements</label>
        <textarea id="ws-msg" required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state.kind === "busy"} className="bg-indigo px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper">
          {state.kind === "busy" ? "Saving…" : "Log wholesale enquiry"}
        </button>
        {state.msg ? <p role="status" className={`text-sm ${state.kind === "err" ? "text-red-700" : "text-indigo"}`}>{state.msg}</p> : null}
      </div>
    </form>
  );
}
