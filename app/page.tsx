import { Suspense } from "react";
import { Desktop } from "./components/Desktop";
import { Panel } from "./components/Panel";

import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://srza.ir"),

  title:
    "About Sobhan Rasoulzadeh Asl | Software Developer & Backend Engineer",

  description:
    "Sobhan Rasoulzadeh Asl (Mr.Sinre, Sobhan-SRZA) is a software developer specializing in JavaScript, TypeScript, Node.js, backend engineering, API development, Discord and Telegram bots, and open-source projects.",

  alternates: {
    canonical: "/about"
  },

  keywords: [
    "Sobhan Rasoulzadeh Asl",
    "Sobhan-SRZA",
    "Mr.Sinre",
    "SRZA",
    "Software Developer",
    "Backend Developer",
    "JavaScript Developer",
    "TypeScript Developer",
    "Node.js Developer",
    "API Development",
    "Discord Bot Developer",
    "Telegram Bot Developer",
    "Persian Caesar",
    "Open Source Developer"
  ],

  openGraph: {
    type: "profile",
    url: "/about",
    title: "About Sobhan Rasoulzadeh Asl | SRZA",
    description:
      "Software developer focused on backend systems, APIs, automation, bots and open-source projects.",
    siteName: "SRZA",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Sobhan Rasoulzadeh Asl — SRZA"
      }
    ]
  },

  twitter: {
    card: "summary_large_image",
    title: "Sobhan Rasoulzadeh Asl | SRZA",
    description:
      "Software Developer specializing in Backend Engineering and JavaScript.",
    images: ["/opengraph-image.png"]
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    }
  }
};

export default function HomePage() {
  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <Desktop />
      <Suspense fallback={null}>
        <Panel />
      </Suspense>
    </main>
  );
}