import config from "@/app/config";

export const SITE = {
  name: "SRZA",
  fullName: "Sobhan Rasoulzadeh Asl",
  aliases: ["Mr.Sinre", "Sobhan-SRZA", "Sobhan_SRZA"],
  title: "Full-Stack Developer",
  tagline:
    "Full-stack developer specializing in JavaScript, TypeScript, Node.js, React, Next.js, Discord & Telegram bots, and open-source tools.",
  locale: "en_US",
  language: "en",
  host: config.host_url,
  email: "sobhan.rasoulzadeh.asl@gmail.com",
  location: {
    city: "Ardabil",
    country: "Iran",
    countryCode: "IR",
  },
  sameAs: [
    "https://github.com/Sobhan-SRZA",
    "https://linkedin.com/in/sobhan-rasoulzadeh-asl/",
    "https://t.me/Sobhan_SRZA",
    "https://instagram.com/mr.sinre",
    "https://github.com/Persian-Caesar",
  ],
  org: {
    name: "Persian Caesar",
    url: "https://github.com/Persian-Caesar",
    founded: "2021",
  },
} as const;

export type SeoPageId =
  | "home"
  | "about"
  | "projects"
  | "skills"
  | "contact"
  | "terminal"
  | "files";

export interface PageSeo {
  id: SeoPageId;
  path: string;
  title: string;
  description: string;
  keywords: string[];
  ogType?: "website" | "profile";
  priority: number;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  index: boolean;
}

export const PAGES: Record<SeoPageId, PageSeo> = {
  home: {
    id: "home",
    path: "/",
    title: "Sobhan Rasoulzadeh Asl | Mr.Sinre | Sobhan-SRZA — Full-Stack Developer",
    description:
      "Sobhan Rasoulzadeh Asl (Mr.Sinre / Sobhan-SRZA) is a full-stack developer from Ardabil, Iran, and founder of Persian Caesar. Explore an interactive OS-style portfolio of Discord bots, NPM packages, web apps, and client work.",
    keywords: [
      "Sobhan Rasoulzadeh Asl",
      "Sobhan-SRZA",
      "Mr.Sinre",
      "SRZA OS",
      "full-stack developer",
      "Persian Caesar",
      "Discord bot developer",
      "TypeScript developer Iran",
    ],
    priority: 1,
    changeFrequency: "weekly",
    index: true,
  },
  about: {
    id: "about",
    path: "/about",
    title: "About Sobhan Rasoulzadeh Asl — Full-Stack Developer & Founder of Persian Caesar",
    description:
      "Biography of Sobhan Rasoulzadeh Asl (Mr.Sinre): full-stack developer specializing in JavaScript, TypeScript, Node.js, React, Next.js, Discord and Telegram bots. Founder of Persian Caesar since 2021. Based in Ardabil, Iran.",
    keywords: [
      "Sobhan Rasoulzadeh Asl",
      "about Sobhan-SRZA",
      "Mr.Sinre biography",
      "Persian Caesar founder",
      "full-stack developer Ardabil",
    ],
    ogType: "profile",
    priority: 0.9,
    changeFrequency: "monthly",
    index: true,
  },
  projects: {
    id: "projects",
    path: "/projects",
    title: "Projects — Discord Bots, NPM Packages & Client Work by Sobhan-SRZA",
    description:
      "Selected projects by Sobhan Rasoulzadeh Asl: All-For-One-Bot (155+ stars), Ticker Boy, Aparat.js, @persian-caesar/discord-player, Padio, DJ Boy, and 25+ client projects across web, bots, and automation.",
    keywords: [
      "All-For-One-Bot",
      "Ticker Boy",
      "Aparat.js",
      "discord-player",
      "Persian Caesar projects",
      "Discord bot portfolio",
      "NPM packages TypeScript",
    ],
    priority: 0.9,
    changeFrequency: "weekly",
    index: true,
  },
  skills: {
    id: "skills",
    path: "/skills",
    title: "Skills — JavaScript, TypeScript, Node.js, React, Next.js & More",
    description:
      "Technical skills of Sobhan Rasoulzadeh Asl: JavaScript, TypeScript, Node.js, React, Next.js, NestJS, MongoDB, Python, Discord.js, Telegraf, Git, REST APIs, and full-stack development.",
    keywords: [
      "JavaScript developer",
      "TypeScript skills",
      "Node.js",
      "React Next.js",
      "NestJS MongoDB",
      "Discord.js Telegraf",
    ],
    priority: 0.8,
    changeFrequency: "monthly",
    index: true,
  },
  contact: {
    id: "contact",
    path: "/contact",
    title: "Contact Sobhan Rasoulzadeh Asl — Email, GitHub, Telegram, LinkedIn",
    description:
      "Get in touch with Sobhan Rasoulzadeh Asl (Mr.Sinre / Sobhan-SRZA). Email, GitHub, LinkedIn, Telegram, WhatsApp, and Discord for collaborations, client work, and open-source projects.",
    keywords: [
      "contact Sobhan-SRZA",
      "Mr.Sinre email",
      "hire full-stack developer Iran",
      "Persian Caesar contact",
    ],
    priority: 0.85,
    changeFrequency: "yearly",
    index: true,
  },
  terminal: {
    id: "terminal",
    path: "/terminal",
    title: "Terminal — Interactive Command-Line Portfolio | SRZA OS",
    description:
      "Explore Sobhan Rasoulzadeh Asl’s portfolio through an interactive terminal: whoami, skills, projects, contact, and more inside SRZA OS.",
    keywords: ["SRZA OS terminal", "interactive portfolio", "developer terminal portfolio"],
    priority: 0.6,
    changeFrequency: "yearly",
    index: true,
  },
  files: {
    id: "files",
    path: "/files",
    title: "Files — Virtual File Manager | SRZA OS",
    description:
      "Browse portfolio apps as files inside SRZA OS: About, Projects, Skills, Contact, Terminal, and more in a desktop-style file manager.",
    keywords: ["SRZA OS files", "portfolio file manager"],
    priority: 0.5,
    changeFrequency: "yearly",
    index: true,
  },
};

/** Crawlable body copy for each public route (visible to crawlers & assistive tech). */
export const PAGE_BODY: Record<
  SeoPageId,
  { h1: string; paragraphs: string[]; bullets?: string[] }
> = {
  home: {
    h1: "Sobhan Rasoulzadeh Asl — Full-Stack Developer (Mr.Sinre / Sobhan-SRZA)",
    paragraphs: [
      "Welcome to SRZA OS, the interactive portfolio of Sobhan Rasoulzadeh Asl, a full-stack developer from Ardabil, Iran, and founder of the Persian Caesar open-source organization.",
      "This site presents work across Discord and Telegram bots, TypeScript NPM packages, web applications with React and Next.js, backend systems with Node.js, and private client projects.",
      "Open the desktop apps or use the routes About, Projects, Skills, and Contact to learn more.",
    ],
    bullets: [
      "Primary stack: JavaScript, TypeScript, Node.js, React, Next.js",
      "Open source: All-For-One-Bot, Ticker Boy, Aparat.js, discord-player",
      "Organization: Persian Caesar (founded 2021)",
    ],
  },
  about: {
    h1: "About Sobhan Rasoulzadeh Asl",
    paragraphs: [
      "Sobhan Rasoulzadeh Asl, known as Mr.Sinre and Sobhan-SRZA, is a full-stack developer specializing in scalable backends, production bots, and modern web applications.",
      "He started programming seriously in 2021, founded Persian Caesar the same year, and has delivered 25+ client projects while maintaining high-impact open-source repositories including All-For-One-Bot (155+ GitHub stars) and Ticker Boy (75+ stars).",
      "Core technologies include JavaScript, TypeScript, Node.js, Express and NestJS, React, Next.js, React Native, MongoDB, Prisma, Discord.js, Telegraf, and Lavalink. He is based in Ardabil, Iran, and studies Computer Engineering.",
    ],
    bullets: [
      "Founder of Persian Caesar (2021)",
      "Full-stack web, bots, APIs, and developer tools",
      "Open-source packages and production Discord/Telegram systems",
    ],
  },
  projects: {
    h1: "Projects by Sobhan Rasoulzadeh Asl",
    paragraphs: [
      "Selected public and client work spans Discord bots, TypeScript packages, automation, and full-stack web products.",
      "Notable repositories include All-For-One-Bot, a full-featured Discord management template with 155+ stars; Ticker Boy, a professional multi-language ticket system; Aparat.js, a TypeScript wrapper for the Aparat platform; and @persian-caesar/discord-player, a Lavalink-powered music player for Discord bots.",
      "Additional work includes Padio, DJ Boy, crypto monitoring tools, Telegram automation, company websites, and more than 25 private client projects.",
    ],
    bullets: [
      "All-For-One-Bot — https://github.com/Persian-Caesar/All-For-One-Bot",
      "Ticker Boy — https://github.com/Persian-Caesar/Ticker-Boy",
      "Aparat.js — https://github.com/aparatjs/aparat.js",
      "@persian-caesar/discord-player — https://github.com/Persian-Caesar/discord-player",
    ],
  },
  skills: {
    h1: "Skills & Technologies",
    paragraphs: [
      "Sobhan works daily with JavaScript and TypeScript across backend and frontend stacks.",
      "Backend experience covers Node.js, Express, NestJS, REST APIs, MongoDB, and Prisma. Frontend and mobile work includes React, Next.js, and React Native. Bot frameworks include Discord.js and Telegraf. Additional languages and tools include Python, C/C++, Git, and embedded AVR projects.",
    ],
    bullets: [
      "JavaScript / TypeScript",
      "Node.js, Express, NestJS",
      "React, Next.js, React Native",
      "MongoDB, Prisma, REST APIs",
      "Discord.js, Telegraf, Lavalink",
      "Python, Git, HTML/CSS",
    ],
  },
  contact: {
    h1: "Contact Sobhan Rasoulzadeh Asl",
    paragraphs: [
      "Reach out for collaborations, client projects, or open-source contributions.",
      "Preferred channels: email sobhan.rasoulzadeh.asl@gmail.com, GitHub @Sobhan-SRZA, LinkedIn, Telegram @Sobhan_SRZA, and WhatsApp. Discord username: mr.sinre.",
    ],
    bullets: [
      "Email: sobhan.rasoulzadeh.asl@gmail.com",
      "GitHub: https://github.com/Sobhan-SRZA",
      "LinkedIn: https://linkedin.com/in/sobhan-rasoulzadeh-asl/",
      "Telegram: https://t.me/Sobhan_SRZA",
      "Organization: https://github.com/Persian-Caesar",
    ],
  },
  terminal: {
    h1: "SRZA OS Terminal",
    paragraphs: [
      "An interactive command-line view of the portfolio. Commands include help, whoami, skills, projects, contact, date, and clear.",
      "Use the terminal app inside SRZA OS or visit related pages for structured content about Sobhan Rasoulzadeh Asl and Persian Caesar projects.",
    ],
  },
  files: {
    h1: "SRZA OS Files",
    paragraphs: [
      "Virtual file manager for portfolio applications: About Me, Projects, Skills, Contact, Terminal, and Settings.",
      "Double-click icons on the desktop or open routes such as /about and /projects for the same content in a windowed interface.",
    ],
  },
};

export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  const base = SITE.host.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p === "/" ? "" : p}`;
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE.host}/#person`,
    name: SITE.fullName,
    alternateName: [...SITE.aliases],
    url: SITE.host,
    image: absoluteUrl("/profile.jpg"),
    email: SITE.email,
    jobTitle: SITE.title,
    description: SITE.tagline,
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.location.city,
      addressCountry: SITE.location.countryCode,
    },
    sameAs: [...SITE.sameAs],
    worksFor: {
      "@type": "Organization",
      name: SITE.org.name,
      url: SITE.org.url,
    },
    knowsAbout: [
      "JavaScript",
      "TypeScript",
      "Node.js",
      "React",
      "Next.js",
      "Discord bots",
      "Telegram bots",
      "REST APIs",
      "Open source software",
    ],
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.host}/#organization`,
    name: SITE.org.name,
    url: SITE.org.url,
    foundingDate: SITE.org.founded,
    founder: {
      "@type": "Person",
      name: SITE.fullName,
      url: SITE.host,
    },
    description:
      "Open-source developer organization building Discord bots, TypeScript packages, APIs, and web solutions.",
    sameAs: [SITE.org.url],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.host}/#website`,
    name: `${SITE.name} OS — Portfolio of ${SITE.fullName}`,
    url: SITE.host,
    description: SITE.tagline,
    inLanguage: SITE.language,
    publisher: { "@id": `${SITE.host}/#person` },
    author: { "@id": `${SITE.host}/#person` },
  };
}

export function profilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE.host}/about#profilepage`,
    url: absoluteUrl("/about"),
    name: `About ${SITE.fullName}`,
    mainEntity: { "@id": `${SITE.host}/#person` },
    isPartOf: { "@id": `${SITE.host}/#website` },
  };
}

export function breadcrumbJsonLd(page: SeoPageId) {
  const item = PAGES[page];
  const elements = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE.host,
    },
  ];
  if (page !== "home") {
    elements.push({
      "@type": "ListItem",
      position: 2,
      name: item.title.split("—")[0].trim().split("|")[0].trim(),
      item: absoluteUrl(item.path) as any,
    });
  }
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: elements,
  };
}

export function buildMetadata(page: SeoPageId) {
  const p = PAGES[page];
  const url = absoluteUrl(p.path);
  const ogImage = {
    url: absoluteUrl("/opengraph-image.png"),
    width: 1200,
    height: 630,
    alt: `${SITE.fullName} — ${SITE.name} OS Portfolio`,
  };
  return {
    title: page === "home" ? { absolute: p.title } : p.title,
    description: p.description,
    keywords: p.keywords,
    alternates: { canonical: url },
    robots: p.index
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false },
    openGraph: {
      type: p.ogType ?? "website",
      locale: SITE.locale,
      url,
      siteName: SITE.name,
      title: p.title,
      description: p.description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: p.title,
      description: p.description,
      images: [absoluteUrl("/opengraph-image.png")],
    },
  };
}
