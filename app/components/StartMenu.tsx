"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useWindowStore } from "../store/useWindowStore";
import { useSettingsStore } from "../store/useSettingsStore";
import {
    APP_LIST,
    APPS,
    appToWindowState,
    type AppId,
    type SourceRect,
} from "../lib/apps";
import { OsGlass } from "./OsGlass";
import {
    PowerIcon,
    GithubIcon,
    LinkedinIcon,
    TelegramIcon,
    InstagramIcon,
    ContactIcon,
} from "./icons/OSIcons";

interface StartMenuProps {
    onClose: () => void;
    onPower: () => void;
}

const CONTACT_LINKS: {
    label: string;
    href: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
}[] = [
        { label: "GitHub", href: "https://github.com/Sobhan-SRZA", Icon: GithubIcon },
        {
            label: "LinkedIn",
            href: "https://linkedin.com/in/sobhan-rasoulzadeh-asl/",
            Icon: LinkedinIcon,
        },
        { label: "Telegram", href: "https://t.me/Sobhan_SRZA", Icon: TelegramIcon },
        { label: "Instagram", href: "https://instagram.com/mr.sinre", Icon: InstagramIcon },
        {
            label: "Email",
            href: "mailto:sobhan.rasoulzadeh.asl@gmail.com",
            Icon: ContactIcon,
        },
    ];

export function StartMenu({ onClose, onPower }: StartMenuProps) {
    const openWindow = useWindowStore((s) => s.openWindow);
    const theme = useSettingsStore((s) => s.theme);
    const logoSrc = theme === "light" ? "/logo-light.png" : "/logo-dark.png";
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: PointerEvent) => {
            const target = e.target;
            if (!(target instanceof Element)) return;
            if (menuRef.current?.contains(target)) return;
            if (target.closest("[data-start-menu-trigger]")) return;
            onClose();
        };
        document.addEventListener("pointerdown", handler, true);
        return () => document.removeEventListener("pointerdown", handler, true);
    }, [onClose]);

    const openAppFromElement = (appId: AppId, el: HTMLElement) => {
        const app = APPS[appId];
        const rect = el.getBoundingClientRect();
        const sourceRect: SourceRect = {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
        };
        openWindow(appToWindowState(app, sourceRect));
        onClose();
    };

    return (
        <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            style={{
                transformOrigin: "bottom left",
                width: "min(540px, calc(100vw - 1rem))",
                height: "min(460px, calc(100vh - 4.5rem))",
            }}
            className="absolute bottom-12 left-2 z-[200]"
        >
            <OsGlass
                variant="menu"
                borderRadius={10}
                className="w-full h-full border border-os-border-strong rounded-md overflow-hidden flex flex-col" 
            >
                <div className="flex-1 min-h-0 flex">
                    {/* Left column: Applications + bottom-left brand */}
                    <div className="flex-1 min-w-0 min-h-0 flex flex-col border-r border-os-border bg-os-menu/90">
                        <div className="flex-1 min-h-0 overflow-y-auto py-1">
                            {APP_LIST.map((app) => (
                                <button
                                    key={app.id}
                                    onClick={(e) =>
                                        openAppFromElement(app.id, e.currentTarget)
                                    }
                                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-os-text hover:bg-accent/10 hover:text-accent transition-colors duration-100 text-left"
                                >
                                    <div
                                        className="flex items-center justify-center shrink-0"
                                        style={{ width: 28, height: 28 }}
                                    >
                                        <app.Icon size={20} />
                                    </div>
                                    <span className="truncate">{app.title}</span>
                                </button>
                            ))}
                        </div>

                        {/* Bottom-left OS name + logo */}
                        <div className="shrink-0 px-3 py-2 border-t border-os-border flex items-center gap-2 bg-os-menu-2/60">
                            <Image
                                src={logoSrc}
                                alt="SRZA OS"
                                width={18}
                                height={18}
                                className="object-contain shrink-0"
                            />
                            <span className="text-xs font-semibold text-os-text">
                                SRZA <span className="text-accent">OS</span>
                            </span>
                            <span className="ml-auto text-[10px] text-os-muted">
                                v1.0
                            </span>
                        </div>
                    </div>

                    {/* Right column: Windows 7 style */}
                    <div className="min-w-fit w-47.5 shrink-0 min-h-0 flex flex-col bg-os-menu-2/90">
                        {/* Profile: avatar right, name left-bottom */}
                        <div className="shrink-0 p-3 border-b border-os-border flex items-end justify-between gap-2.5">
                            <div className="min-w-0 pb-1">
                                <div className="text-sm font-semibold text-os-text truncate">
                                    Sobhan
                                </div>
                            </div>

                            <div
                                className="rounded-sm bg-accent/15 border border-accent/40 flex items-center justify-center shrink-0 overflow-hidden p-1"
                                style={{ width: 40, height: 40 }}
                            >
                                <Image
                                    src={logoSrc}
                                    alt="SRZA"
                                    width={30}
                                    height={30}
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </div>

                        {/* Important links only */}
                        <div className="flex-1 min-h-0 overflow-y-auto py-1">
                            {CONTACT_LINKS.map((link) => {
                                const Icon = link.Icon;
                                const isExternal = link.href.startsWith("http");
                                return (
                                    <a
                                        key={link.label}
                                        href={link.href}
                                        target={isExternal ? "_blank" : undefined}
                                        rel={isExternal ? "noopener noreferrer" : undefined}
                                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-os-text-2 hover:bg-accent/10 hover:text-accent transition-colors duration-100"
                                    >
                                        <span
                                            className="flex items-center justify-center shrink-0"
                                            style={{ width: 19, height: 19 }}
                                        >
                                            <Icon size={20} />
                                        </span>
                                        <span className="truncate">{link.label}</span>
                                    </a>
                                );
                            })}
                        </div>

                        {/* Shut down: Windows 7 split button bottom-right */}
                        <div className="shrink-0 p-2 border-t border-os-border bg-os-panel/70">
                            <div className="flex items-stretch gap-1">
                                <button
                                    type="button"
                                    onClick={onPower}
                                    className="flex-1 flex items-center justify-center gap-2 h-9 rounded-sm bg-danger/20 hover:bg-danger/30 border border-danger/40 text-xs font-medium text-danger-text transition-colors duration-100"
                                >
                                    <PowerIcon size={14} />
                                    <span>Shut down</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </OsGlass>
        </motion.div>
    );
}