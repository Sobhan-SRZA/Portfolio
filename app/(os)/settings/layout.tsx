import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings — Customize SRZA OS",
  description:
    "Adjust interface typography and taskbar pinned applications in the SRZA OS settings app.",
  alternates: { canonical: "/settings" },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
