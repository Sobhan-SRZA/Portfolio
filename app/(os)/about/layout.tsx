import type { Metadata } from "next";

export const metadata: Metadata = {
    metadataBase: new URL("https://srza.ir"),
    title: "About Sobhan Rasoulzadeh Asl | Software Developer & Backend Engineer",
    description:
        "Sobhan Rasoulzadeh Asl (Mr.Sinre, Sobhan-SRZA) is a software developer specializing in JavaScript, TypeScript, Node.js, APIs, and bots.",
    alternates: { canonical: "/about" },
    robots: { index: true, follow: true },
};

export default function AboutLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}