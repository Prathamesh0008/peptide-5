import type { Metadata } from "next";
import { PolicyView } from "@/components/ui/PolicyView";
import { policyDrafts } from "@/content/site-content";

export const metadata: Metadata = { title: "Shipping Info" };

export default function ShippingPage() {
  return <PolicyView crumb="Shipping" {...policyDrafts.shipping} />;
}
