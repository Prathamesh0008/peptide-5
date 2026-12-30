"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/components/providers/StoreProviders";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const { setUser } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, phone, password };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      setUser(data.user);
      router.push(data.user.role === "admin" ? "/admin" : "/account");
      router.refresh();
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto max-w-md space-y-4 border border-rule bg-white p-6 sm:p-8"
    >
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-indigo">
        Nila Assay Account · Isolated Session
      </p>
      <h1 className="font-serif text-2xl font-semibold text-indigo">
        {mode === "login" ? "Sign in" : "Create a demo account"}
      </h1>

      {mode === "register" ? (
        <>
          <div>
            <label htmlFor="auth-name" className="block text-xs font-semibold text-indigo">
              Full name
            </label>
            <input
              id="auth-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="auth-phone" className="block text-xs font-semibold text-indigo">
              Mobile (optional)
            </label>
            <input
              id="auth-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
            />
          </div>
        </>
      ) : null}

      <div>
        <label htmlFor="auth-email" className="block text-xs font-semibold text-indigo">
          Email
        </label>
        <input
          id="auth-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="auth-password" className="block text-xs font-semibold text-indigo">
          Password
        </label>
        <input
          id="auth-password"
          type="password"
          required
          minLength={mode === "register" ? 8 : 1}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-sm"
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="w-full bg-indigo px-5 py-3 text-sm font-semibold text-lilac hover:bg-indigo-soft disabled:opacity-60"
      >
        {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
      </button>

      <div className="flex flex-wrap justify-between gap-2 border-t border-rule pt-4 text-xs text-indigo-muted">
        {mode === "login" ? (
          <>
            <Link href="/account/register" className="underline hover:text-indigo">
              Need an account? Register
            </Link>
            <Link href="/account/reset" className="underline hover:text-indigo">
              Reset password
            </Link>
          </>
        ) : (
          <Link href="/account/login" className="underline hover:text-indigo">
            Already registered? Sign in
          </Link>
        )}
      </div>
    </form>
  );
}
