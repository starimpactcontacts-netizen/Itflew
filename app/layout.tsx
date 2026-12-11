import type { Metadata, Viewport } from "next";
import { Inter, Marcellus } from "next/font/google";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import SiteChrome from "@/components/SiteChrome";
import StoreOnly from "@/components/StoreOnly";
import ScrollReveal from "@/components/ScrollReveal";
import SupportChat from "@/components/SupportChat";
import { AccessibilityFab } from "@/components/Accessibility";
import LanguagePrompt from "@/components/LanguagePrompt";
import CookieBanner from "@/components/CookieBanner";
import Track from "@/components/Track";
import PublicOnly from "@/components/PublicOnly";
import { A11Y_BOOT } from "@/lib/a11y";

// Closest open match to the Emaar-style flared Roman capitals.
const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });
// clean sans for small product-page text
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "It Flew! | The Original Viral Telekinesis Trick Store", template: "%s | It Flew!" },
  description: "The original viral telekinesis trick store. It Flew! makes Fly Thread Pro, the trick behind the viral telekinesis can prank, plus Fly Thread Mini and Fly Ring. No magic skills needed.",
  applicationName: "It Flew!",
  keywords: ["It Flew", "itflew", "It Flew magic", "Fly Thread", "Fly Thread Pro", "Fly Thread Mini", "telekinesis trick", "levitation magic trick", "make things float", "floating magic trick", "telekinesis prank", "telekinesis trick", "It Flew Stockholm", "magic for beginners"],
  metadataBase: new URL("https://itflew.com"),
  openGraph: {
    title: "It Flew! | The Original Viral Telekinesis Trick Store",
    description: "The original viral telekinesis trick store. Make a can fly with Fly Thread Pro. No magic skills needed.",
    url: "https://itflew.com",
    siteName: "It Flew!",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  verification: { other: { "facebook-domain-verification": "pph04l0f80x6vsldy5exyknnvwmleb" } },
};

export const viewport: Viewport = { themeColor: "#121214" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT }} />
      </head>
      <body>
        <CartProvider>
          <PublicOnly><StoreOnly><Header /></StoreOnly></PublicOnly>
          {children}
          <PublicOnly>
            <SiteChrome>
              <Footer />
            </SiteChrome>
            <CartDrawer />
            <SupportChat />
            <AccessibilityFab />
            <LanguagePrompt />
            <CookieBanner />
            <ScrollReveal />
          </PublicOnly>
          <Track />
        </CartProvider>
      </body>
    </html>
  );
}
