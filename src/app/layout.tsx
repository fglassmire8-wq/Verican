import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Oswald } from "next/font/google";
import { AgeGateModal } from "@/components/AgeGateModal";
import { Providers } from "@/components/Providers";
import { CANONICAL_SITE_ORIGIN } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/site";
import "./globals.css";

// Google Analytics 4 measurement ID for greenvaultnj.com.
const GA_MEASUREMENT_ID = "G-E1ZD150EM7";

const inter = Inter({
  subsets: ["latin"],
  // Variable font: every weight from one file.
  variable: "--font-inter",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

// Per request so share tags stay aligned with the live catalog.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(CANONICAL_SITE_ORIGIN),
    verification: { google: "hlmBa3KT28pmkNZWQhghrpmlBmUq0sBjC6y0mVNMBi8" },
    title: {
      default: SITE_TITLE,
      template: `%s · ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    openGraph: {
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${oswald.variable}`}>
      <body className="antialiased bg-ink text-cream">
        {/* Open-vault interior photo behind every inner page. Hidden on the homepage,
            which keeps its own vault-door background. Decorative only. */}
        <div className="inner-vault-bg" aria-hidden="true" />
        <Providers>{children}</Providers>
        <AgeGateModal />
        {/* Google Analytics 4 (gtag.js), loaded on every page. */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
        </Script>
      </body>
    </html>
  );
}
