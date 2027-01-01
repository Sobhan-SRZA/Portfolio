import type { Metadata, Viewport } from "next";
import "./globals.css";
import config from "./config";
import { SITE, PAGES, absoluteUrl } from "./lib/seo";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Allow zoom for accessibility (better SEO / Core Web Vitals perception)
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060d16" },
    { media: "(prefers-color-scheme: light)", color: "#e8f4fc" },
  ],
};

const home = PAGES.home;
const ogImage = {
  url: absoluteUrl("/opengraph-image.png"),
  width: 1200,
  height: 630,
  alt: `${SITE.fullName} — ${SITE.name} OS Portfolio`,
};
const ogProfileImg = {
  url: absoluteUrl("/profile.png"),
  width: 720,
  height: 720,
  alt: `${SITE.fullName} — ${SITE.name} Profile`,
};

export const metadata: Metadata = {
  metadataBase: new URL(config.host_url),

  title: {
    default: home.title,
    template: `%s | ${SITE.name}`,
  },

  description: home.description,
  keywords: [...home.keywords, ...SITE.aliases],
  applicationName: `${SITE.name} OS`,
  authors: [{ name: SITE.fullName, url: SITE.host }],
  creator: SITE.fullName,
  publisher: SITE.fullName,
  category: "technology",
  classification: "Portfolio",

  alternates: {
    canonical: absoluteUrl("/"),
    types: {
      "text/plain": absoluteUrl("/llms.txt"),
    },
  },

  icons: {
    icon: [
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/logo-light.png", media: "(prefers-color-scheme: light)", type: "image/png" },
      { url: "/logo-dark.png", media: "(prefers-color-scheme: dark)", type: "image/png" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },

  manifest: "/manifest.webmanifest",

  openGraph: {
    type: "website",
    locale: SITE.locale,
    url: SITE.host,
    siteName: SITE.name,
    title: home.title,
    description: home.description,
    images: [ogImage, ogProfileImg],
  },

  twitter: {
    card: "summary_large_image",
    title: home.title,
    description: home.description,
    images: [absoluteUrl("/opengraph-image.png"), absoluteUrl("/profile.png")],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  other: {
    "geo.region": "IR-07",
    "geo.placename": "Ardabil",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={SITE.language} suppressHydrationWarning>
      <head>
        <link rel="author" href="/humans.txt" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable site summary" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
