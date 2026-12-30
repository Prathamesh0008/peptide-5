import type { Metadata } from "next";
import { PolicyView } from "@/components/ui/PolicyView";
import { policyDrafts } from "@/content/site-content";

export const metadata: Metadata = { title: "Returns" };

export default function ReturnsPage() {
  return <PolicyView crumb="Returns" {...policyDrafts.returns} />;
}
