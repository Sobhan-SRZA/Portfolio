import type { Metadata } from "next";
import "./globals.css";
import config from "./config";

export const metadata: Metadata = {
  metadataBase: new URL(`${config.host_url}`),

  title: {
    default: "Sobhan Rasoulzadeh Asl | Mr.Sinre | Sobhan-SRZA",
    template: "%s | Sobhan-SRZA",
  },

  icons: {
    icon: "/apple-icon.png",
    apple: "/favicon-16.png",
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

  authors: [
    {
      name: "Sobhan Rasoulzadeh Asl",
      url: `${config.host_url}`,
    },
  ],

  creator: "Sobhan Rasoulzadeh Asl",
  publisher: "Sobhan Rasoulzadeh Asl",

  alternates: {
    canonical: `${config.host_url}`,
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
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Sobhan Rasoulzadeh Asl — SRZA OS Portfolio"
      }
    ]
  },

  twitter: {
    card: "summary_large_image",
    title: "Sobhan Rasoulzadeh Asl | SRZA",
    description:
      "Full-stack developer, open-source contributor and builder of digital products.",
    images: ["/opengraph-image.png"]
  },

  verification: {
    google: "EZgPBTuc1pcin_lnG4Ka8LMqkfyrMymW0HowkP80u9o"
  },

  robots: {
    index: true,
    follow: true
  }
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  dateCreated: "2026-01-01T00:00:00+03:30",
  dateModified: new Date().toISOString(),
  mainEntity: {
    "@type": "Person",
    name: "Sobhan Rasoulzadeh Asl",
    alternateName: ["Mr.Sinre", "Sobhan-SRZA", "SobhanSRZA", "SRZA", "Persian Caesar"],
    url: `${config.host_url}`,
    image: `${config.host_url}/logo.png`,
    jobTitle: "Full-Stack Developer",
    description:
      "Full-stack developer specializing in JavaScript, TypeScript, Node.js, React, Next.js, Discord & Telegram bots, and open-source projects.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ardabil",
      addressCountry: "IR",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Islamic Azad University",
    },
    worksFor: {
      "@type": "Organization",
      name: "Persian Caesar",
      url: "https://github.com/Persian-Caesar",
    },
    sameAs: [
      "https://github.com/Sobhan-SRZA",
      "https://linkedin.com/in/sobhan-rasoulzadeh-asl-a0679635b",
      "https://t.me/Sobhan_SRZA",
      "https://instagram.com/mr.sinre",
    ],
    knowsAbout: [
      "JavaScript", "TypeScript", "Node.js", "React", "Next.js",
      "NestJS", "MongoDB", "Python", "Discord.js", "Telegraf",
      "Lavalink", "REST APIs", "React Native", "C++",
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />

        {children}
      </body>
    </html>
  );
}