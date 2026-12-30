import type { Metadata } from "next";
import { PolicyView } from "@/components/ui/PolicyView";
import { policyDrafts } from "@/content/site-content";

export const metadata: Metadata = { title: "Terms Draft" };

export default function TermsPage() {
  return <PolicyView crumb="Terms" {...policyDrafts.terms} />;
}
