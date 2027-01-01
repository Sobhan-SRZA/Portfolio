"use client";

import { IconBrandWhatsapp } from "@tabler/icons-react";
import {
    GithubIcon,
    LinkedinIcon,
    TelegramIcon,
    InstagramIcon,
    ContactIcon,
} from "../icons/OSIcons";
import { PhoneIcon, Copy, Check, MessageCircle } from "lucide-react";
import { useState } from "react";

const primaryEmail = "sobhan.rasoulzadeh.asl@gmail.com";

const links = [
    {
        label: "GitHub",
        value: "github.com/Sobhan-SRZA",
        href: "https://github.com/Sobhan-SRZA",
        Icon: GithubIcon,
        group: "social" as const,
    },
    {
        label: "LinkedIn",
        value: "linkedin.com/in/sobhan-rasoulzadeh-asl",
        href: "https://linkedin.com/in/sobhan-rasoulzadeh-asl/",
        Icon: LinkedinIcon,
        group: "social" as const,
    },
    {
        label: "Telegram",
        value: "t.me/Sobhan_SRZA",
        href: "https://t.me/Sobhan_SRZA",
        Icon: TelegramIcon,
        group: "chat" as const,
    },
    {
        label: "Telegram 2",
        value: "t.me/mrsinre",
        href: "https://t.me/mrsinre",
        Icon: TelegramIcon,
        group: "chat" as const,
    },
    {
        label: "Instagram",
        value: "instagram.com/mr.sinre",
        href: "https://instagram.com/mr.sinre",
        Icon: InstagramIcon,
        group: "social" as const,
    },
    {
        label: "WhatsApp",
        value: "+98 993 434 7502",
        href: "https://wa.me/+989934347502",
        Icon: IconBrandWhatsapp,
        group: "chat" as const,
    },
    {
        label: "Phone",
        value: "+98 993 434 7502",
        href: "tel:+989934347502",
        Icon: PhoneIcon,
        group: "chat" as const,
    },
];

export function ContactApp() {
    const [copied, setCopied] = useState(false);

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(primaryEmail);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch {
            /* ignore */
        }
    };

    const social = links.filter((l) => l.group === "social");
    const chat = links.filter((l) => l.group === "chat");

    return (
        <div className="flex flex-col h-full min-h-0 text-os-text">
            <header className="shrink-0 pb-3 border-b border-os-border">
                <div className="flex items-center gap-2">
                    <MessageCircle size={18} className="text-accent" />
                    <h2 className="text-base font-semibold tracking-tight">Contact</h2>
                </div>
                <p className="text-xs text-os-muted mt-1">
                    Prefer email for work · social for everything else
                </p>
            </header>

            {/* Email hero */}
            <a
                href={`mailto:${primaryEmail}`}
                className="mt-3 flex items-center gap-3 p-3.5 rounded-md border border-accent/35 bg-accent/5 hover:bg-accent/10 transition-colors"
            >
                <div className="w-10 h-10 rounded-md border border-accent/30 bg-os-window flex items-center justify-center shrink-0">
                    <ContactIcon size={20} />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="text-[11px] text-accent font-medium">Email</div>
                    <div className="text-sm text-os-text truncate">{primaryEmail}</div>
                </div>
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        void copyEmail();
                    }}
                    className="shrink-0 p-2 rounded-md border border-os-border bg-os-card hover:border-accent/40 text-os-text-2 hover:text-accent transition-colors"
                    title="Copy email"
                >
                    {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                </button>
            </a>

            <Section title="Social">
                {social.map((item) => (
                    <LinkRow key={item.label} {...item} />
                ))}
            </Section>

            <Section title="Chat & phone">
                {chat.map((item) => (
                    <LinkRow key={item.label} {...item} />
                ))}
            </Section>

            <div className="mt-auto pt-3 text-[11px] text-os-muted border-t border-os-border">
                Discord · <span className="text-os-text-2">mr.sinre</span>
            </div>
        </div>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="mt-4">
            <h3 className="text-[10px] uppercase tracking-wider text-os-muted mb-1.5 px-0.5">
                {title}
            </h3>
            <div className="rounded-md border border-os-border overflow-hidden divide-y divide-os-border/70 bg-os-card/50">
                {children}
            </div>
        </section>
    );
}

function LinkRow({
    label,
    value,
    href,
    Icon,
}: {
    label: string;
    value: string;
    href: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
}) {
    const external = href.startsWith("http");
    return (
        <a
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="flex items-center gap-3 px-3 py-2.5 hover:bg-accent/8 transition-colors"
        >
            <Icon size={18} className="shrink-0 text-os-text-2" />
            <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-os-text">{label}</div>
                <div className="text-[11px] text-os-muted truncate">{value}</div>
            </div>
            <ArrowCue />
        </a>
    );
}

function ArrowCue() {
    return (
        <span className="text-os-muted text-xs opacity-60" aria-hidden>
            ↗
        </span>
    );
}
