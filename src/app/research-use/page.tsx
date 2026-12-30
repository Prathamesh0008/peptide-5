import type { Metadata } from "next";
import { PolicyView } from "@/components/ui/PolicyView";
import { policyDrafts } from "@/content/site-content";

export const metadata: Metadata = { title: "Research-Use Notice" };

export default function ResearchUsePage() {
  return <PolicyView crumb="Research-Use Notice" {...policyDrafts.researchUse} />;
}
