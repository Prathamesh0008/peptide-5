"use client";

import { useState } from "react";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "busy" | "ok" | "err"; msg: string }>({
    kind: "idle",
    msg: "",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "busy", msg: "" });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name,
          email,
          phone,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setState({ kind: "err", msg: data.error || "Could not submit message." });
        return;
      }
      setState({ kind: "ok", msg: data.message });
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setState({ kind: "err", msg: "Network error. Please retry." });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-rule bg-white p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ct-name" className="block text-xs font-semibold text-indigo">
            Full name
          </label>
          <input
            id="ct-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="ct-email" className="block text-xs font-semibold text-indigo">
            Email
          </label>
          <input
            id="ct-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ct-phone" className="block text-xs font-semibold text-indigo">
            Phone (optional)
          </label>
          <input
            id="ct-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="ct-subject" className="block text-xs font-semibold text-indigo">
            Subject
          </label>
          <input
            id="ct-subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
          />
        </div>
      </div>
      <div>
        <label htmlFor="ct-msg" className="block text-xs font-semibold text-indigo">
          Message
        </label>
        <textarea
          id="ct-msg"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={state.kind === "busy"}
          className="bg-indigo px-6 py-2.5 text-sm font-semibold text-lilac hover:bg-indigo-soft disabled:opacity-60"
        >
          {state.kind === "busy" ? "Sending…" : "Send demo enquiry"}
        </button>
        {state.msg ? (
          <p role="status" className={`text-sm ${state.kind === "err" ? "text-red-700" : "text-indigo"}`}>
            {state.msg}
          </p>
        ) : null}
      </div>
    </form>
  );
}
