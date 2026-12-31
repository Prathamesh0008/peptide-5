import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { AdminConsole } from "@/features/admin/AdminConsole";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { listAllOrders } from "@/server/orders";
import { listRecentOutboxPreviews } from "@/server/providers/mail";
import {
  getAdminStats,
  getAllBatchDocuments,
  getProducts,
  listEnquiries,
} from "@/server/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account/login");

  if (user.role !== "admin") {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-red-300">
          403 · Admin role required
        </p>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-indigo">
          Restricted workspace
        </h1>
        <p className="mt-4 text-base text-indigo-muted">
          Signed in as <strong>{user.email}</strong> (customer role). Create a local admin account using{" "}
          <code className="font-mono">npm.cmd run create-admin</code>.
        </p>
        <Link
          href="/account"
          className="mt-6 inline-block bg-indigo px-6 py-2 text-base font-semibold text-paper"
        >
          Back to account
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Admin" }]} />
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo">
          Role-Protected Demo Desk
        </p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-indigo">
          Nila Assay Admin Console
        </h1>
        <p className="mt-1 text-base text-indigo-muted">
          Changes persist directly to <code className="font-mono">data/nla-lab.sqlite</code> and appear immediately on the storefront.
        </p>
      </div>
      <AdminConsole
        initialStats={getAdminStats()}
        initialProducts={getProducts({ includeInactive: true })}
        initialOrders={listAllOrders(getDb())}
        initialDocuments={getAllBatchDocuments()}
        initialEnquiries={listEnquiries()}
        initialOutbox={listRecentOutboxPreviews(25)}
      />
    </section>
  );
}
