import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TrackOrderClient } from "@/features/orders/TrackOrderClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Track Order",
  robots: { index: false, follow: false },
};

export default function TrackOrderPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Track order" }]} />
      <div className="mb-8 max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo">
          Ownership-Protected Lookup
        </p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-indigo sm:text-5xl">
          Track a demo order
        </h1>
        <p className="mt-2 text-base text-indigo-muted">
          Guests enter both order number and receipt token. Signed-in order owners can look up their own orders by order number alone.
        </p>
      </div>
      <Suspense fallback={<p className="text-base text-indigo-muted">Loading tracker…</p>}>
        <TrackOrderClient />
      </Suspense>
    </section>
  );
}
