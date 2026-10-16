import type { Metadata } from "next";
import { StaticPageRoute } from "@/components/site/static-page-route";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return <StaticPageRoute page="contact" />;
}
