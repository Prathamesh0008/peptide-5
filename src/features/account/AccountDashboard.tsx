"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore, type ClientUser } from "@/components/providers/StoreProviders";
import { formatInr } from "@/lib/money";
import type { FullOrderView } from "@/server/orders";

export function AccountDashboard({
  initialUser,
  orders,
}: {
  initialUser: ClientUser;
  orders: FullOrderView[];
}) {
  const router = useRouter();
  const { setUser } = useStore();
  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone);
  const [institution, setInstitution] = useState(initialUser.institution);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, institution }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Could not update profile.");
        return;
      }
      setUser(data.user);
      setMsg("Profile saved.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-rule bg-lilac p-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-indigo">
            Signed in ({initialUser.role})
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-indigo">
            {initialUser.name}
          </h2>
          <p className="text-base text-indigo-muted">{initialUser.email}</p>
        </div>
        <div className="flex gap-4">
          {initialUser.role === "admin" ? (
            <Link
              href="/admin"
              className="bg-indigo px-4 py-2 text-xs font-semibold text-lilac"
            >
              Open Admin Console
            </Link>
          ) : null}
          <button
            type="button"
            onClick={signOut}
            className="border border-rule bg-paper px-4 py-2 text-xs font-semibold text-indigo hover:border-indigo"
          >
            Sign out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={saveProfile}
          className="space-y-4 border border-rule bg-lilac p-6 lg:col-span-5"
        >
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-indigo">
            Profile Details
          </h3>
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold">
              Full name
            </label>
            <input
              id="prof-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-rule bg-paper px-4 py-2 text-base"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold">
              Mobile
            </label>
            <input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full border border-rule bg-paper px-4 py-2 text-base"
            />
          </div>
          <div>
            <label htmlFor="prof-inst" className="block text-xs font-semibold">
              Lab / organisation
            </label>
            <input
              id="prof-inst"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="mt-1 w-full border border-rule bg-paper px-4 py-2 text-base"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="bg-indigo px-6 py-2 text-xs font-semibold text-paper hover:bg-indigo-soft"
          >
            {busy ? "Saving…" : "Save profile"}
          </button>
          {msg ? (
            <p role="status" className="text-xs text-indigo">
              {msg}
            </p>
          ) : null}
        </form>

        <section className="border border-rule bg-lilac p-6 lg:col-span-7">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-indigo">
            Order History ({orders.length})
          </h3>
          {orders.length === 0 ? (
            <p className="mt-4 text-base text-indigo-muted">
              No demo orders placed under this account yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-rule">
              {orders.map((ord) => (
                <li key={ord.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-mono text-base font-semibold text-indigo">
                      {ord.orderNumber}
                    </p>
                    <p className="text-xs text-indigo-muted">
                      {ord.unitCount} unit(s) · Payment: {ord.paymentStatus} · Fulfilment:{" "}
                      <strong>{ord.fulfilmentStatus}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold tabular-nums">
                      {formatInr(ord.totalPaise)}
                    </span>
                    <Link
                      href={`/track-order?order=${encodeURIComponent(ord.orderNumber)}`}
                      className="text-xs font-semibold text-indigo underline underline-offset-4"
                    >
                      View timeline
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
