import type { Metadata } from "next";
import { SeoContent } from "@/app/components/SeoContent";
import { buildMetadata } from "@/app/lib/seo";

export const metadata: Metadata = buildMetadata("contact");

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SeoContent page="contact" />
      {children}
    </>
  );
}
