
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { SITE_URL } from "@/lib/site-config";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  // Google Search Console verification
  verification: {
    google: "iPuR86ALnwFDSrLSyrhB6JDSja5XTrbmg-t9GUhPtvE",
  },

  title: {
    default:
      "Rony Hossain — Practical Articles on Technology, Money, and Living Well",
    template: "%s | Rony Hossain",
  },

  description:
    "Rony Hossain writes original, practical articles on technology, AI tools, personal finance, habits, learning, and travel. Built for readers who want useful answers without the filler.",

  keywords: [
    "Rony Hossain",
    "articles",
    "technology",
    "AI tools",
    "personal finance",
    "habits",
    "productivity",
    "learning",
    "travel",
  ],

  authors: [{ name: "Rony Hossain", url: SITE_URL }],
  creator: "Rony Hossain",
  publisher: "Rony Hossain",

  robots: {
    index: true,
    follow: true,
  },

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Rony Hossain",
    title:
      "Rony Hossain — Practical Articles on Technology, Money, and Living Well",
    description:
      "Original, practical articles on technology, AI tools, personal finance, habits, learning, and travel.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Rony Hossain — Practical Articles",
    description:
      "Original, practical articles on technology, money, and living well.",
  },

  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfair.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>

        <Toaster />
        <SonnerToaster richColors position="top-right" />
      </body>
    </html>
  );
}
