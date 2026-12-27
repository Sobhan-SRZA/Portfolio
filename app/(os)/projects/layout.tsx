import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Projects — Discord Bots, NPM Packages & Client Work",
    description:
        "Selected projects by Sobhan Rasoulzadeh Asl (Sobhan-SRZA): Aparat.js, @persian-caesar/discord-player, All-For-One-Bot (155+ stars), Ticker Boy, and 25+ client projects.",
    alternates: { canonical: "/projects" },
    robots: { index: true, follow: true },
}

const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Persian Caesar",
    url: "https://github.com/Persian-Caesar",
    founder: { "@type": "Person", name: "Sobhan Rasoulzadeh Asl" },
    foundingDate: "2021",
    description:
        "Open-source developer organization building Discord bots, TypeScript packages, APIs, and web solutions.",
    sameAs: ["https://github.com/Persian-Caesar"],
};;

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}