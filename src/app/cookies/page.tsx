import type { Metadata } from "next";
import { StaticPageRoute } from "@/components/site/static-page-route";

export const metadata: Metadata = {
  title: "Cookie Policy",
  alternates: { canonical: "/cookies" },
};

export default function CookiePolicyPage() {
  return <StaticPageRoute page="cookies" />;
}
