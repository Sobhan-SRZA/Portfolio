import type { Metadata, Viewport } from "next";
import "./globals.css";
import config from "./config";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#07111d",
};


export const metadata: Metadata = {
  metadataBase: new URL(`${config.host_url}`),

  title: {
    default: "Sobhan Rasoulzadeh Asl | Mr.Sinre | Sobhan-SRZA",
    template: "%s | SRZA",
  },

  description:
    "Sobhan Rasoulzadeh Asl, known as Mr.Sinre and Sobhan-SRZA, is a full-stack developer specializing in JavaScript, TypeScript, Node.js, React, Next.js, APIs, Discord and Telegram bots, and open-source projects.",

  keywords: [
    "Sobhan Rasoulzadeh Asl",
    "Sobhan-SRZA",
    "Sobhan_SRZA",
    "SobhanSRZA",
    "Mr.Sinre",
    "SRZA",
    "Full Stack Developer",
    "JavaScript Developer",
    "TypeScript Developer",
    "Node.js Developer",
    "React Developer",
    "Next.js Developer",
    "Discord Bot Developer",
    "Telegram Bot Developer",
    "Persian Caesar",
  ],

  authors: [{ name: "Sobhan Rasoulzadeh Asl", url: `${config.host_url}` }],
  creator: "Sobhan Rasoulzadeh Asl",
  publisher: "Sobhan Rasoulzadeh Asl",

  alternates: { canonical: `${config.host_url}` },

  icons: {
    icon: [
      { url: "/logo-light.png", media: "(prefers-color-scheme: light)", type: "image/png" },
      { url: "/logo-dark.png", media: "(prefers-color-scheme: dark)", type: "image/png" },
    ],
    apple: "/logo-light.png",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${config.host_url}`,
    siteName: "SRZA",
    title: "Sobhan Rasoulzadeh Asl | Mr.Sinre | Sobhan-SRZA",
    description:
      "Full-stack developer building modern web applications, backend systems, bots and digital products.",
    images: [
      {
        url: "/logo-dark.png",
        width: 512,
        height: 512,
        alt: "SRZA OS Logo",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Sobhan Rasoulzadeh Asl | SRZA",
    description:
      "Full-stack developer, open-source contributor and builder of digital products.",
    images: ["/logo-dark.png"],
  },

  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}