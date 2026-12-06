import type { Metadata } from "next";
import { DM_Sans, Inter, Sora } from "next/font/google";
/** Sunrise: Omelora's shared design tokens (--sr-*), from the sunrise repo. */
import "@omelora/sunrise/sunrise.css";
import "./globals.css";
import "./font-trial.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { SiteSchema } from "@/components/site-schema";
import Alert from "@/components/alert";


/** Body font, self-hosted by Next. globals.css reads it through --font-dm-sans. */
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
/** Navbar font, the same Inter the Activities board and Bridge use. The navbar reads --font-inter. */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
/** TRIAL: Sora for body text. Remove this, its className below and the font-trial.css import to switch back. */
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });

const SITE_DESCRIPTION =
  "Omelora is a youth-led nonprofit breaking barriers in education. We find what keeps students at learning centers from learning, build a fix, and rally student clubs to fund it.";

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
    <html lang="en" className={`${dmSans.variable} ${inter.variable} ${sora.variable}`}>
      <body>
        <SiteSchema />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}