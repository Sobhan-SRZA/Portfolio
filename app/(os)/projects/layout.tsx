import type { Metadata } from "next";
import { SeoContent } from "@/app/components/SeoContent";
import { buildMetadata } from "@/app/lib/seo";

export const metadata: Metadata = buildMetadata("projects");

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SeoContent page="projects" />
      {children}
    </>
  );
}
