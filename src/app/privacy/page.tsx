import type { Metadata } from "next";
import { PolicyView } from "@/components/ui/PolicyView";
import { policyDrafts } from "@/content/site-content";

export const metadata: Metadata = { title: "Privacy Notice" };

export default function PrivacyPage() {
  return <PolicyView crumb="Privacy" {...policyDrafts.privacy} />;
}
