import type { MetadataRoute } from "next";
import { PAGES, absoluteUrl, type SeoPageId } from "./lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const ids = Object.keys(PAGES) as SeoPageId[];
  return ids
    .filter((id) => PAGES[id].index)
    .map((id) => {
      const p = PAGES[id];
      return {
        url: absoluteUrl(p.path),
        lastModified: new Date(),
        changeFrequency: p.changeFrequency,
        priority: p.priority,
      };
    });
}
