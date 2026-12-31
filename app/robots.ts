import type { MetadataRoute } from "next";
import config from "./config";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            { userAgent: "*", allow: "/", disallow: ["/private/", "/api/"] },
            { userAgent: "GPTBot", allow: "/" },
            { userAgent: "OAI-SearchBot", allow: "/" },
            { userAgent: "ChatGPT-User", allow: "/" },
            { userAgent: "PerplexityBot", allow: "/" },
            { userAgent: "Claude-SearchBot", allow: "/" },
            { userAgent: "Claude-User", allow: "/" },
            { userAgent: "Google-Extended", allow: "/" },
            { userAgent: "Applebot-Extended", allow: "/" },
            { userAgent: "ClaudeBot", allow: "/" },
            { userAgent: "CCBot", allow: "/" },
        ],
        host: config.host_url,
        sitemap: `${config.host_url}/sitemap.xml`,
    };
}