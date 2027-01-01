"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, FolderGit2, Filter, Package, Bot, Briefcase } from "lucide-react";

type Category = "All" | "NPM Package" | "Discord Bot" | "Client Project";

interface Project {
    title: string;
    category: Exclude<Category, "All">;
    desc: string;
    tech: string[];
    link: string;
    highlight?: string;
}

const projects: Project[] = [
    {
        title: "Aparat.js",
        category: "NPM Package",
        desc: "Official TypeScript wrapper for Aparat — profiles, videos, live streams and search. Built for bots and backend services.",
        tech: ["TypeScript", "Node.js"],
        link: "https://github.com/aparatjs/aparat.js",
        highlight: "API kit",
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
        desc: "Full-featured Discord bot template — moderation, music, tickets and utility.",
        tech: ["TypeScript", "Discord.js"],
        link: "https://github.com/Persian-Caesar/All-For-One-Bot",
        highlight: "154+ ★",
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
        desc: "Hybrid community management bot — ongoing production work.",
        tech: ["Node.js", "Discord.js"],
        link: "",
    },
    {
        title: "Crypto Funding Rate Monitor",
        category: "Client Project",
        desc: "Real-time arbitrage detection across exchanges with Telegram alerts.",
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

const CAT_ICON = {
    "NPM Package": Package,
    "Discord Bot": Bot,
    "Client Project": Briefcase,
} as const;

export function ProjectsApp() {
    const [cat, setCat] = useState<Category>("All");

    const filtered = useMemo(
        () => (cat === "All" ? projects : projects.filter((p) => p.category === cat)),
        [cat]
    );

    const counts = useMemo(() => {
        const m: Record<string, number> = { All: projects.length };
        for (const p of projects) m[p.category] = (m[p.category] ?? 0) + 1;
        return m;
    }, []);

    return (
        <div className="flex flex-col h-full min-h-0 text-os-text">
            <header className="shrink-0 pb-3 border-b border-os-border">
                <div className="flex items-center gap-2">
                    <FolderGit2 size={18} className="text-accent" />
                    <h2 className="text-base font-semibold tracking-tight">Projects</h2>
                </div>
                <p className="text-xs text-os-muted mt-1">
                    Selected work from GitHub and client deliveries
                </p>

                <div className="flex flex-wrap items-center gap-1.5 mt-3">
                    <Filter size={12} className="text-os-muted mr-0.5" />
                    {(["All", "NPM Package", "Discord Bot", "Client Project"] as Category[]).map(
                        (c) => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setCat(c)}
                                className={`px-2 py-1 text-[11px] rounded-md border transition-colors ${
                                    cat === c
                                        ? "border-accent/50 bg-accent/15 text-accent"
                                        : "border-os-border bg-os-card-2 text-os-text-2 hover:border-accent/30"
                                }`}
                            >
                                {c}
                                <span className="ml-1 font-mono opacity-70">
                                    {counts[c] ?? 0}
                                </span>
                            </button>
                        )
                    )}
                </div>
            </header>

            <div className="flex-1 min-h-0 overflow-auto pt-3 space-y-2.5 pr-0.5">
                {filtered.map((p) => {
                    const Icon = CAT_ICON[p.category];
                    return (
                        <article
                            key={p.title}
                            className="group relative p-3.5 rounded-md border border-os-border bg-os-card/70 hover:border-accent/45 hover:bg-os-card transition-colors"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 flex items-start gap-2.5">
                                    <div className="mt-0.5 w-8 h-8 rounded-md border border-os-border bg-os-window flex items-center justify-center shrink-0">
                                        <Icon size={15} className="text-accent" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-semibold text-os-text truncate">
                                                {p.title}
                                            </h3>
                                            {p.highlight && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded border border-accent/35 bg-accent/10 text-accent">
                                                    {p.highlight}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-[11px] text-os-muted mt-0.5">
                                            {p.category}
                                        </div>
                                    </div>
                                </div>
                                {p.link ? (
                                    <a
                                        href={p.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="shrink-0 inline-flex items-center gap-0.5 text-[11px] text-os-text-2 hover:text-accent transition-colors"
                                    >
                                        Open
                                        <ArrowUpRight size={12} />
                                    </a>
                                ) : (
                                    <span className="shrink-0 text-[10px] text-os-muted">
                                        Private / client
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-os-text-2 leading-relaxed mt-2.5 pl-[42px]">
                                {p.desc}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2.5 pl-[42px]">
                                {p.tech.map((t) => (
                                    <span
                                        key={t}
                                        className="px-1.5 py-0.5 text-[10px] rounded border border-os-border bg-os-window text-os-text-2"
                                    >
                                        {t}
                                    </span>
                                ))}
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
