import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { AccountDashboard } from "@/features/account/AccountDashboard";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { listOrdersForUser } from "@/server/orders";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account/login");

  const orders = listOrdersForUser(getDb(), user.id);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Account" }]} />
      <h1 className="mb-8 font-serif text-2xl font-semibold text-indigo">
        Account & order history
      </h1>
      <AccountDashboard initialUser={user} orders={orders} />
    </section>
  );
}
