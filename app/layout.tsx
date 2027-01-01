import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
/** Sunrise: Omelora's shared design tokens (--sr-*), from the sunrise repo. */
import "@omelora/sunrise/sunrise.css";
import "./globals.css";

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { SiteSchema } from "@/components/site-schema";

/** Sora: one lead sentence per screen. Inter: everything else. The same pair as Bridge and Fundraise. */
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const SITE_DESCRIPTION =
  "Omelora is a youth-led nonprofit project breaking barriers in education. Student clubs raise money, volunteers give their time, and learning centers get what their students need.";

export const metadata: Metadata = {
  // Absolute base for canonical and social image URLs.
  metadataBase: new URL("https://www.omelora.org"),
  title: "Omelora | Breaking barriers in education",
  description: SITE_DESCRIPTION,
  applicationName: "Omelora",
  openGraph: {
    title: "Omelora | Breaking barriers in education",
    description: SITE_DESCRIPTION,
    url: "https://www.omelora.org",
    siteName: "Omelora",
    type: "website",
    images: [{ url: "/imgs/opengraph.png", width: 1200, height: 630, alt: "Omelora" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Omelora | Breaking barriers in education",
    description: SITE_DESCRIPTION,
    images: ["/imgs/opengraph.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sora.variable} ${inter.variable}`}>
      <body>
        {/* The bar across the top while a page loads. The same settings as Bridge. */}
        <NextTopLoader color="#0094ff" height={3} showSpinner={false} crawl speed={200} shadow={false} />
        <SiteSchema />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}