import { SeoContent } from "@/app/components/SeoContent";
import { buildMetadata } from "@/app/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata("home");

export default function HomePage() {
  return <SeoContent page="home" />;
}
