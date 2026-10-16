import type { Metadata } from "next";
import { StaticPageRoute } from "@/components/site/static-page-route";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <StaticPageRoute page="privacy" />;
}
