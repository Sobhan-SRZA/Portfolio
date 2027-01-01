import type { Metadata } from "next";
import { SeoContent } from "@/app/components/SeoContent";
import { buildMetadata } from "@/app/lib/seo";

export const metadata: Metadata = buildMetadata("files");

export default function FilesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SeoContent page="files" />
      {children}
    </>
  );
}
