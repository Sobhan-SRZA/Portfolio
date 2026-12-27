import {
    Code2,
    GraduationCap,
    BriefcaseBusiness,
    Terminal,
    Server,
    Database,
    Globe,
    Cpu,
    Users,
    Rocket,
    CalendarDays,
    GitBranch,
    Layers3,
    ArrowUpRight,
    Blocks,
    Workflow,
    Bot,
    Radio,
    Smartphone,
    Package,
    Zap,
} from "lucide-react";

import { IconBrandGithub } from "@tabler/icons-react";
import Image from "next/image";

import profileImage from "../../../public/profile.jpg"

const technologies = [
    { name: "JavaScript", category: "Primary Language", icon: Code2 },
    { name: "TypeScript", category: "Primary Language", icon: Code2 },
    { name: "Node.js", category: "Backend Runtime", icon: Server },
    { name: "Express.js / NestJS", category: "Backend Framework", icon: Workflow },
    { name: "REST APIs", category: "Backend", icon: Globe },
    { name: "React", category: "Frontend", icon: Layers3 },
    { name: "Next.js", category: "Frontend", icon: Globe },
    { name: "React Native", category: "Mobile", icon: Smartphone },
    { name: "MongoDB / Prisma", category: "Database", icon: Database },
    { name: "Discord.js / Telegraf", category: "Bot Frameworks", icon: Bot },
    { name: "Python", category: "Additional Language", icon: Terminal },
    { name: "Git / GitHub", category: "Development Tools", icon: GitBranch },
];

const timeline = [
    {
        date: "2018 – 2020",
        period: "Early Years",
        title: "Content Creation & Digital Exploration",
        subtitle: "S.R.Z.A Action & Gaming",
        description:
            "Started exploring the digital world through content creation (S.R.Z.A Action) and later gaming/YouTube content (S.R.Z.A Gamer). These early experiences built curiosity about how software and online communities work.",
        icon: Rocket,
        projects: [
            "Content creation (S.R.Z.A Action)",
            "Gaming & YouTube experiments",
        ],
    },
    {
        date: "2021",
        period: "Programming Start",
        title: "First Serious Steps in Programming",
        subtitle: "JavaScript, Node.js & Discord Bots",
        description:
            "Began programming seriously with JavaScript and Node.js. Quickly moved from basic projects to building practical Discord bots and automation tools. Founded Persian Caesar the same year.",
        icon: Code2,
        projects: [
            "JavaScript & Node.js foundations",
            "Early Discord bot experiments",
            "Persian Caesar founded",
        ],
    },
    {
        date: "2021 – 2023",
        period: "Bot Development",
        title: "Production Discord Bots",
        subtitle: "All-For-One-Bot, DJ Boy, Ticker Boy & Padio",
        description:
            "Focused heavily on Discord bots and automation systems. Built All-For-One-Bot (full-featured moderation, music, tickets, utility — 155+ stars), music bots with custom channels, advanced ticket systems, and radio streaming bots used by real communities.",
        icon: Bot,
        projects: [
            "All-For-One-Bot — Full Discord Manager (155+ ★)",
            "DJ Boy — Music bot with custom channels",
            "Ticker Boy — Advanced ticket system (75+ ★)",
            "Padio — Multi-language Discord radio bot",
        ],
    },
    {
        date: "2023 – 2024",
        period: "Education & Growth",
        title: "Computer Engineering & Open Source",
        subtitle: "University + Persian Caesar Ecosystem",
        description:
            "Started Computer Engineering studies while expanding the Persian Caesar open-source ecosystem. Released reusable packages, improved bot architectures, and delivered real client projects including company websites and custom bots.",
        icon: GraduationCap,
        projects: [
            "Computer Engineering (Islamic Azad University)",
            "Aparat.js — TypeScript wrapper for Aparat",
            "Company websites (Arta Omran Varaq, Kouhestan Steel)",
            "snowflake-id & other utilities",
        ],
    },
    {
        date: "2024 – 2025",
        period: "Full-Stack Expansion",
        title: "Beyond Bots: Web, APIs & Automation",
        subtitle: "Online Shop, Telegram Tools & Client Work",
        description:
            "Expanded into full-stack web applications, Telegram automation, API integrations, and developer tools. Delivered 25+ private client projects while maintaining and improving public open-source work.",
        icon: Layers3,
        projects: [
            "Full-Stack Online Shop (auth, cart, products)",
            "Anonymous Chat Bot (Telegram)",
            "Telegram Message Editor & automation tools",
            "Project Snapshotter",
            "Crypto Funding Rate Monitor",
        ],
    },
    {
        date: "2025 – 2026",
        period: "Modern Engineering",
        title: "Production Systems & Infrastructure",
        subtitle: "TypeScript, React Native, Lavalink & Portfolio",
        description:
            "Focused on production-ready architecture: custom Discord music infrastructure with Lavalink, React Native chat applications, modern web platforms, and the personal portfolio at srza.ir. Continued refining open-source packages and client solutions.",
        icon: Cpu,
        projects: [
            "@persian-caesar/discord-player (Lavalink)",
            "Real-time Chat Application (React Native)",
            "Arta Omran Varaq & other client websites",
            "Personal Portfolio — srza.ir",
            "Hardware lab projects (AVR / ATmega16)",
        ],
    },
];

const expertise = [
    {
        title: "Backend Engineering",
        description:
            "Building scalable server-side applications, designing REST APIs, integrating third-party services, and creating maintainable architectures with Node.js, Express, NestJS, and Prisma.",
        icon: Server,
    },
    {
        title: "Discord & Telegram Bots",
        description:
            "Developing production bots and automation systems: ticket platforms, music players (Lavalink), radio streaming, moderation, notifications, and custom client solutions.",
        icon: Bot,
    },
    {
        title: "Web Development",
        description:
            "Creating modern web applications, company websites, dashboards, and e-commerce solutions using React, Next.js, TypeScript, and Tailwind CSS.",
        icon: Globe,
    },
    {
        title: "Mobile Development",
        description:
            "Building cross-platform mobile applications with React Native and TypeScript, including real-time chat and API-driven products.",
        icon: Smartphone,
    },
    {
        title: "Automation & Integrations",
        description:
            "Connecting external services, designing automated workflows, handling webhooks, real-time events, and monitoring tools (including crypto alerts).",
        icon: Workflow,
    },
    {
        title: "Open Source Development",
        description:
            "Founding and maintaining Persian Caesar — publishing reusable TypeScript packages, high-impact Discord bots, and tools used by developers worldwide.",
        icon: Blocks,
    },
];

const featuredProjects = [
    {
        name: "All-For-One-Bot",
        category: "Discord Bot Template",
        description:
            "Full-featured Discord management bot (moderation, music, tickets, utility, giveaways). 155+ stars and actively rewritten in modern TypeScript + MongoDB.",
        url: "https://github.com/Persian-Caesar/All-For-One-Bot",
        icon: Bot,
    },
    {
        name: "Ticker Boy",
        category: "Discord Ticket System",
        description:
            "Professional ticket system with dashboard, multi-language support, claim system, transcripts, and configurable workflows. 75+ stars.",
        url: "https://github.com/Persian-Caesar/Ticker-Boy",
        icon: Workflow,
    },
    {
        name: "Aparat.js",
        category: "NPM Package",
        description:
            "Official TypeScript wrapper for Aparat (Iran’s leading video platform) — profiles, videos, live streams, and search.",
        url: "https://github.com/aparatjs/aparat.js",
        icon: Package,
    },
    {
        name: "DJ Boy",
        category: "Discord Music Bot",
        description:
            "Music player for Discord with custom channel support and smart voice management, powered by a custom Lavalink ecosystem.",
        url: "https://github.com/Persian-Caesar/DJ-Boy",
        icon: Radio,
    },
    {
        name: "Padio",
        category: "Discord Radio Bot",
        description:
            "Advanced multi-language Discord radio bot for high-quality online radio streaming into voice channels.",
        url: "https://github.com/Persian-Caesar/Padio",
        icon: Radio,
    },
    {
        name: "Anonymous Chat Bot",
        category: "Telegram Bot",
        description:
            "Telegram bot for anonymous conversations with referral system, profile-based matching, and full media support.",
        url: "https://github.com/Sobhan-SRZA/Anonymous-Chat-Bot",
        icon: Bot,
    },
    {
        name: "Liquid Glass",
        category: "React Component",
        description:
            "Customizable React component for beautiful liquid glass / glassmorphism effects with displacement distortion.",
        url: "https://github.com/Persian-Caesar/Liquid-Glass",
        icon: Blocks,
    },
    {
        name: "Project Snapshotter",
        category: "Developer Utility",
        description:
            "Python utility that collects project text files into a structured snapshot while respecting ignore rules.",
        url: "https://github.com/Sobhan-SRZA/Project-Snapshotter",
        icon: Terminal,
    },
];

function SectionTitle({
    label,
    title,
}: {
    label: string;
    title: string;
}) {
    return (
        <div className="mb-3">
            <div className="text-[9px] uppercase tracking-[0.2em] text-[#FFE083] font-semibold mb-1">
                {label}
            </div>

            <h3 className="text-sm font-semibold text-gray-100">
                {title}
            </h3>
        </div>
    );
}

export function AboutApp() {
    return (
        <div
            dir="ltr"
            className="space-y-6 text-gray-200 pb-5"
        >
            {/* Profile Header */}
            <section className="relative overflow-hidden rounded-sm border border-gray-700/70 bg-gradient-to-br from-[#252b30] to-[#1b2024] p-4">
                <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full border border-[#FFE083]/10" />
                <div className="absolute -right-5 -top-5 w-24 h-24 rounded-full border border-[#FFE083]/10" />

                <div className="relative flex items-start gap-3">
                    <div className="w-14 h-14 shrink-0 rounded-sm overflow-hidden border border-[#FFE083]/30">
                        <Image
                            src={profileImage}
                            alt="Sobhan Rasoulzadeh Asl"
                            width={56}
                            height={56}
                            className="w-full h-full object-cover"
                            priority
                        />
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-base font-bold text-white">
                            Sobhan Rasoulzadeh Asl
                        </h2>

                        <p className="text-[10px] text-[#FFE083] mt-1 tracking-wide">
                            FULL-STACK DEVELOPER · FOUNDER OF PERSIAN CAESAR
                        </p>

                        <p className="text-[10px] text-gray-400 mt-1">
                            Mr.Sinre · Sobhan-SRZA · Ardabil, Iran
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                    {[
                        "Full-Stack Development",
                        "JavaScript & TypeScript",
                        "Discord & Telegram Bots",
                        "Open Source",
                        "Computer Engineering",
                    ].map((tag) => (
                        <span
                            key={tag}
                            className="px-2 py-1 text-[9px] rounded-sm bg-black/20 border border-gray-700 text-gray-300"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </section>

            {/* Introduction */}
            <section>
                <SectionTitle
                    label="01 / INTRODUCTION"
                    title="About Me"
                />

                <div className="space-y-3 text-xs leading-[1.9] text-gray-300">
                    <p>
                        I'm Sobhan Rasoulzadeh Asl (known as Mr.Sinre or
                        Sobhan-SRZA), a full-stack developer from Ardabil,
                        Iran, and the founder of Persian Caesar. I focus on
                        building clean, scalable, and production-ready
                        systems — from advanced Discord & Telegram bots to
                        full-stack web applications, APIs, and developer tools.
                    </p>

                    <p>
                        I started programming seriously in 2021. Since then
                        I have delivered 25+ private client projects and
                        maintained high-impact open-source repositories,
                        including All-For-One-Bot (155+ stars) and Ticker Boy
                        (75+ stars). My work prioritizes maintainability,
                        performance, and real-world usefulness.
                    </p>

                    <p>
                        JavaScript and TypeScript are my primary languages.
                        I work daily with Node.js, Express/NestJS, React,
                        Next.js, React Native, MongoDB, Prisma, Discord.js,
                        Telegraf, and Lavalink. I also have experience with
                        Python, C/C++, and embedded systems (AVR).
                    </p>

                    <p>
                        Through Persian Caesar I publish reusable packages
                        and production bots that help other developers and
                        communities. You can explore my work at{" "}
                        <a
                            href="https://srza.ir"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#FFE083] hover:underline"
                        >
                            srza.ir
                        </a>{" "}
                        and on{" "}
                        <a
                            href="https://github.com/Sobhan-SRZA"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#FFE083] hover:underline"
                        >
                            GitHub
                        </a>
                        .
                    </p>
                </div>
            </section>

            {/* Stats */}
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                    {
                        value: "5+",
                        label: "Years Programming",
                        icon: CalendarDays,
                    },
                    {
                        value: "25+",
                        label: "Client Projects",
                        icon: BriefcaseBusiness,
                    },
                    {
                        value: "155+",
                        label: "Stars on Top Repo",
                        icon: IconBrandGithub,
                    },
                    {
                        value: "2021",
                        label: "Programming Since",
                        icon: Rocket,
                    },
                ].map((stat) => (
                    <div
                        key={stat.label}
                        className="p-3 bg-[#252b30] border border-gray-700/60 rounded-sm"
                    >
                        <stat.icon
                            size={15}
                            className="text-[#FFE083] mb-2"
                        />

                        <div className="text-base font-bold text-white">
                            {stat.value}
                        </div>

                        <div className="text-[9px] text-gray-500 mt-1">
                            {stat.label}
                        </div>
                    </div>
                ))}
            </section>

            {/* Expertise */}
            <section>
                <SectionTitle
                    label="02 / PROFESSIONAL FOCUS"
                    title="Areas of Expertise"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {expertise.map((item) => (
                        <div
                            key={item.title}
                            className="flex gap-3 p-3 bg-[#252b30] border border-gray-700/60 rounded-sm hover:border-[#FFE083]/40 transition-colors"
                        >
                            <div className="shrink-0 w-8 h-8 flex items-center justify-center bg-[#FFE083]/10 rounded-sm">
                                <item.icon
                                    size={17}
                                    className="text-[#FFE083]"
                                />
                            </div>

                            <div>
                                <h4 className="text-[11px] font-semibold text-gray-100">
                                    {item.title}
                                </h4>

                                <p className="text-[10px] leading-relaxed text-gray-400 mt-1">
                                    {item.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Technologies */}
            <section>
                <SectionTitle
                    label="03 / TECH STACK"
                    title="Technologies & Tools"
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {technologies.map((tech) => (
                        <div
                            key={tech.name}
                            className="flex items-center gap-2 p-2.5 bg-[#252b30] border border-gray-700/60 rounded-sm"
                        >
                            <tech.icon
                                size={15}
                                className="text-[#FFE083] shrink-0"
                            />

                            <div className="min-w-0">
                                <div className="text-[10px] text-gray-200 font-medium">
                                    {tech.name}
                                </div>

                                <div className="text-[9px] text-gray-500">
                                    {tech.category}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Featured Projects */}
            <section>
                <SectionTitle
                    label="04 / SELECTED WORK"
                    title="Featured Projects"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {featuredProjects.map((project) => (
                        <a
                            key={project.name}
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex gap-3 p-3 bg-[#252b30] border border-gray-700/60 rounded-sm hover:border-[#FFE083]/40 transition-colors"
                        >
                            <div className="shrink-0 w-9 h-9 flex items-center justify-center bg-[#FFE083]/10 rounded-sm">
                                <project.icon
                                    size={17}
                                    className="text-[#FFE083]"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1">
                                    <h4 className="text-[11px] font-semibold text-gray-100">
                                        {project.name}
                                    </h4>

                                    <ArrowUpRight
                                        size={11}
                                        className="text-gray-500 group-hover:text-[#FFE083] transition-colors"
                                    />
                                </div>

                                <p className="text-[9px] text-[#FFE083] mt-0.5">
                                    {project.category}
                                </p>

                                <p className="text-[10px] leading-relaxed text-gray-400 mt-1">
                                    {project.description}
                                </p>
                            </div>
                        </a>
                    ))}
                </div>

                <a
                    href="https://github.com/Sobhan-SRZA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-3 text-[10px] text-[#FFE083] hover:underline"
                >
                    Explore All GitHub Projects
                    <ArrowUpRight size={12} />
                </a>
            </section>

            {/* Timeline */}
            <section>
                <SectionTitle
                    label="05 / DEVELOPMENT JOURNEY"
                    title="My Journey & Milestones"
                />

                <div className="relative ml-2 border-l border-gray-700 pl-5 space-y-6">
                    {timeline.map((item) => (
                        <div
                            key={item.date + item.title}
                            className="relative"
                        >
                            {/* Timeline Marker */}
                            <div className="absolute -left-[27px] top-0.5 w-3 h-3 rounded-full bg-[#1e2226] border-2 border-[#FFE083]" />

                            {/* Date */}
                            <div className="flex items-center gap-2 mb-1">
                                <item.icon
                                    size={13}
                                    className="text-[#FFE083]"
                                />

                                <span className="text-[9px] font-semibold text-[#FFE083] tracking-wider">
                                    {item.date}
                                </span>

                                <span className="text-[8px] text-gray-500 border border-gray-700 px-1.5 py-0.5 rounded-sm">
                                    {item.period}
                                </span>
                            </div>

                            {/* Title */}
                            <h4 className="text-xs font-semibold text-gray-100">
                                {item.title}
                            </h4>

                            <p className="text-[10px] text-[#FFE083]/80 mt-0.5">
                                {item.subtitle}
                            </p>

                            {/* Description */}
                            <p className="text-[10px] leading-relaxed text-gray-400 mt-2">
                                {item.description}
                            </p>

                            {/* Related Projects */}
                            <div className="mt-2 p-2.5 bg-[#252b30]/70 border border-gray-700/50 rounded-sm">
                                <div className="flex items-center gap-1.5 mb-2">
                                    <Zap
                                        size={11}
                                        className="text-[#FFE083]"
                                    />

                                    <span className="text-[9px] font-semibold text-gray-300">
                                        Related Work
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {item.projects.map((project) => (
                                        <span
                                            key={project}
                                            className="px-2 py-1 text-[9px] bg-black/20 border border-gray-700/70 rounded-sm text-gray-400"
                                        >
                                            {project}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Community */}
            <section className="p-4 rounded-sm border border-[#FFE083]/20 bg-[#FFE083]/5">
                <div className="flex items-center gap-2 mb-2">
                    <Users
                        size={17}
                        className="text-[#FFE083]"
                    />

                    <h3 className="text-xs font-semibold text-white">
                        Persian Caesar
                    </h3>
                </div>

                <p className="text-[10px] leading-relaxed text-gray-300">
                    Persian Caesar is the open-source developer organization
                    I founded in 2021. We build high-quality Discord bots,
                    TypeScript packages, APIs, and web solutions with a focus
                    on stability, Persian-first support, and developer
                    experience. Public projects include All-For-One-Bot,
                    Ticker Boy, Padio, discord-player, and more.
                </p>

                <a
                    href="https://github.com/Persian-Caesar"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-3 text-[10px] text-[#FFE083] hover:underline"
                >
                    Explore GitHub Organization
                    <ArrowUpRight size={12} />
                </a>
            </section>

            {/* Personal Information */}
            <section>
                <SectionTitle
                    label="06 / PERSONAL PROFILE"
                    title="Additional Information"
                />

                <div className="grid grid-cols-2 gap-2">
                    {[
                        {
                            icon: GraduationCap,
                            label: "Education",
                            value: "Computer Engineering",
                        },
                        {
                            icon: BriefcaseBusiness,
                            label: "Professional Focus",
                            value: "Full-Stack Development",
                        },
                        {
                            icon: Code2,
                            label: "Primary Stack",
                            value: "JavaScript / TypeScript",
                        },
                        {
                            icon: CalendarDays,
                            label: "Programming Since",
                            value: "2021",
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex gap-2 items-center p-2.5 bg-[#252b30] border border-gray-700/60 rounded-sm"
                        >
                            <item.icon
                                size={15}
                                className="text-[#FFE083] shrink-0"
                            />

                            <div className="min-w-0">
                                <div className="text-[9px] text-gray-500">
                                    {item.label}
                                </div>

                                <div className="text-[10px] text-gray-200 mt-0.5">
                                    {item.value}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <div className="pt-3 border-t border-gray-700/60 text-center">
                <p className="text-[9px] text-gray-500">
                    Designed & Developed by Sobhan Rasoulzadeh Asl
                </p>

                <p className="text-[9px] text-gray-600 mt-1">
                    SRZA · Personal Portfolio · 2026
                </p>

                <a
                    href="https://srza.ir"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-[9px] text-[#FFE083] hover:underline"
                >
                    srza.ir
                    <ArrowUpRight size={10} />
                </a>
            </div>
        </div>
    );
}