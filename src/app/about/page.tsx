import type { Metadata } from "next";
import { PolicyView } from "@/components/ui/PolicyView";
import { policyDrafts } from "@/content/site-content";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return <PolicyView crumb="About" {...policyDrafts.about} />;
}
