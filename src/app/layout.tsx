import type { Metadata } from "next";
import { ThemeInit, JsonLd } from "@/components/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://webdosolutions.vercel.app"),
  title: {
    default: "Webdo Solutions — AI Digital Marketing Institute & Agency | Lahore",
    template: "%s | Webdo Solutions",
  },
  description:
    "Learn Technical SEO, AEO, GEO, WordPress and Claude AI workflows from Sir Ozair Sharif — followed by a guaranteed 3-month live agency internship on real US, UK, CA & UAE client accounts. FBR Registered (NTN 3520141929089).",
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
  openGraph: {
    type: "website",
    siteName: "Webdo Solutions",
    locale: "en_PK",
    title: "Webdo Solutions — AI Digital Marketing Institute & Agency | Lahore",
    description:
      "Learn Technical SEO, AEO, GEO, WordPress and Claude AI workflows from Sir Ozair Sharif — followed by a guaranteed 3-month live agency internship on real US, UK, CA & UAE client accounts.",
    url: "/",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Instrument+Sans:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
        <meta name="geo.region" content="PK-PB" />
        <meta name="geo.placename" content="Lahore, Pakistan" />
        <ThemeInit />
        <JsonLd />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
