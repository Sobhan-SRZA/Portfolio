import type { Metadata } from "next";
import { SeoContent } from "@/app/components/SeoContent";
import { buildMetadata } from "@/app/lib/seo";

export const metadata: Metadata = buildMetadata("about");

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SeoContent page="about" />
      {children}
    </>
  );
}
