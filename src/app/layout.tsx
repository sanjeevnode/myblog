import type { Metadata } from "next";
import "./globals.css";
import { Atkinson_Hyperlegible, Gabarito } from "next/font/google";
import { cn } from "@/lib/utils";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { Toaster } from "@/components/ui/sonner";
import { SiteFooter } from "@/components/layout/site-footer";
import NextTopLoader from "nextjs-toploader";

const display = Gabarito({ subsets: ["latin"], variable: "--font-display" });
const text = Atkinson_Hyperlegible({
  subsets: ["latin"],
  variable: "--font-text",
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: everyday tech, explained`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_IN" },
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", display.variable, text.variable)}>
      <body className="flex min-h-screen flex-col antialiased">
        <a
          href="#main"
          className="sr-only z-50 bg-black px-6 py-4 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to the page
        </a>
        <NextTopLoader color="#000" height={4} showSpinner={false} shadow={false} />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}
