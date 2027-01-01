import type { MetadataRoute } from "next";
import { SITE } from "./lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} OS — ${SITE.fullName}`,
    short_name: SITE.name,
    description: SITE.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#060d16",
    theme_color: "#060d16",
    lang: SITE.language,
    dir: "ltr",
    categories: ["portfolio", "developer", "productivity"],
    icons: [
      {
        src: "/logo-dark.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
