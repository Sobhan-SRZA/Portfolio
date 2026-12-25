const projects = [
    {
        title: "Aparat.js",
        category: "NPM Package",
        desc: "Official TypeScript wrapper for the Aparat platform — profiles, videos, live streams and search. Ideal for bots and backend services.",
        tech: ["TypeScript", "Node.js"],
        link: "https://github.com/aparatjs/aparat.js",
    },
    {
        title: "@persian-caesar/discord-player",
        category: "NPM Package",
        desc: "Lightweight, type-safe Lavalink-powered music player for Discord bots.",
        tech: ["TypeScript", "Lavalink"],
        link: "https://github.com/Persian-Caesar/discord-player",
    },
    {
        title: "@persian-caesar/chatbot",
        category: "NPM Package",
        desc: "Persian-first TypeScript chatbot engine with memory and knowledge graph.",
        tech: ["TypeScript", "AI"],
        link: "https://github.com/Persian-Caesar/chatbot",
    },
    {
        title: "All-For-One-Bot",
        category: "Discord Bot",
        desc: "Full-featured Discord bot template — moderation, music, tickets and utility. 154+ stars.",
        tech: ["TypeScript", "Discord.js"],
        link: "https://github.com/Persian-Caesar/All-For-One-Bot",
    },
    {
        title: "Ticker Boy",
        category: "Discord Bot",
        desc: "Professional ticket system with dashboard and multi-language support.",
        tech: ["Node.js", "Discord.js"],
        link: "",
    },
    {
        title: "Padio",
        category: "Discord Bot",
        desc: "High-quality multi-language radio streaming bot for Discord.",
        tech: ["Node.js", "Discord.js"],
        link: "",
    },
    {
        title: "DJ Boy",
        category: "Discord Bot",
        desc: "Music bot with custom channel support and smart voice management.",
        tech: ["Node.js", "Discord.js"],
        link: "",
    },
    {
        title: "HyCom",
        category: "Discord Bot",
        desc: "Hybrid community management bot — one of the ongoing projects.",
        tech: ["Node.js", "Discord.js"],
        link: "",
    },
    {
        title: "Crypto Funding Rate Monitor",
        category: "Client Project",
        desc: "Real-time arbitrage detection across multiple exchanges with Telegram alerts.",
        tech: ["Python", "ccxt", "aiohttp"],
        link: "",
    },
    {
        title: "Telegram Bot Builder",
        category: "Client Project",
        desc: "Centralized engine to create and manage multiple independent Telegram bots.",
        tech: ["Python", "Telegram API"],
        link: "",
    },
];

export function ProjectsApp() {
    return (
        <div className="space-y-4 text-gray-200">
            <div>
                <h2 className="text-lg font-semibold text-[#FFE083]">Projects</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                    Selected work from GitHub and client projects — {projects.length} items
                </p>
            </div>

            <div className="grid gap-3">
                {projects.map((p) => (
                    <div
                        key={p.title}
                        className="p-3 bg-[#2d3436] rounded-sm border border-gray-700/50 hover:border-[#FFE083]/40 transition-colors"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <div className="text-sm font-medium text-gray-100">{p.title}</div>
                                <div className="text-[10px] text-[#FFE083] mt-0.5">{p.category}</div>
                            </div>
                            {p.link && (
                                <a
                                    href={p.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] text-gray-400 hover:text-[#FFE083] shrink-0"
                                >
                                    GitHub ↗
                                </a>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">{p.desc}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                            {p.tech.map((t) => (
                                <span
                                    key={t}
                                    className="px-1.5 py-0.5 text-[9px] rounded-sm bg-[#1e2226] text-gray-400 border border-gray-700/60"
                                >
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}