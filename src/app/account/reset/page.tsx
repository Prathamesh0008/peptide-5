import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ResetPasswordClient } from "@/features/account/ResetPasswordClient";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Account", href: "/account" },
          { label: "Reset password" },
        ]}
      />
      <Suspense fallback={<p className="text-base text-indigo-muted">Loading…</p>}>
        <ResetPasswordClient />
      </Suspense>
    </section>
  );
}
