import type { Metadata } from "next";
import { StaticPageRoute } from "@/components/site/static-page-route";

export const metadata: Metadata = {
  title: "About Rony Hossain",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <StaticPageRoute page="about" />;
}
