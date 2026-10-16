import type { Metadata } from "next";
import { StaticPageRoute } from "@/components/site/static-page-route";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliateDisclosurePage() {
  return <StaticPageRoute page="affiliate" />;
}
