import type { Metadata } from "next";
import { SeoContent } from "@/app/components/SeoContent";
import { buildMetadata } from "@/app/lib/seo";

export const metadata: Metadata = buildMetadata("skills");

export default function SkillsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SeoContent page="skills" />
      {children}
    </>
  );
}
