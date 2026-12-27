import type { MetadataRoute } from "next";
import config from "./config";

const apps = ["about", "projects", "skills", "contact", "terminal", "files"];

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        {
            url: config.host_url,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 1,
        },
        ...apps.map((app) => ({
            url: `${config.host_url}/${app}`,
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.8,
        })),
    ];
}