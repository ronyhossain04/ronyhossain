import type { Metadata } from "next";
import { StaticPageRoute } from "@/components/site/static-page-route";

export const metadata: Metadata = {
  title: "Terms of Use",
  alternates: { canonical: "/terms-of-use" },
};

export default function TermsOfUsePage() {
  return <StaticPageRoute page="terms" />;
}
