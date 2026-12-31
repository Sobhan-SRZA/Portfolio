"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useWindowStore } from "../store/useWindowStore";
import { APP_LIST, APPS, appToWindowState, type AppId, type SourceRect } from "../lib/apps";
import {
    PowerIcon,
    SettingsIcon,
    GithubIcon,
    LinkedinIcon,
    TelegramIcon,
    InstagramIcon,
    ContactIcon,
} from "./icons/OSIcons";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { PhoneIcon } from "lucide-react";
import logoImage from "../../public/logo.png";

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
        { label: "Telegram 2", href: "https://t.me/mrsinre", Icon: TelegramIcon },
        { label: "Instagram", href: "https://instagram.com/mr.sinre", Icon: InstagramIcon },
        {
            label: "WhatsApp",
            href: "https://wa.me/+989934347502",
            Icon: IconBrandWhatsapp as React.ComponentType<{ size?: number; className?: string }>,
        },
        {
            label: "Phone",
            href: "tel:+989934347502",
            Icon: PhoneIcon as React.ComponentType<{ size?: number; className?: string }>,
        },
        {
            label: "Email",
            href: "mailto:sobhan.rasoulzadeh.asl@gmail.com",
            Icon: ContactIcon,
        },
    ];

export function StartMenu({ onClose, onPower }: StartMenuProps) {
    const openWindow = useWindowStore((s) => s.openWindow);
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

    // Settings در ستون راست است، پس از لیست چپ حذف می‌شود
    const leftApps = APP_LIST.filter((app) => app.id !== "settings");

    return (
        <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            style={{
                transformOrigin: "bottom left",
                // ابعاد px ثابت تا در فونت ۲۲px به‌هم نریزد
                width: "min(620px, calc(100vw - 1rem))",
                height: "min(470px, calc(100vh - 4.5rem))",
            }}
            className="absolute bottom-12 left-2 bg-[#1e2226] border border-gray-600/60 rounded-md shadow-2xl z-[200] overflow-hidden flex flex-col"
        >
            {/* Header — لوگو به جای متن */}
            <div className="shrink-0 px-3 py-2 bg-[#2d3436] border-b border-gray-700/50 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                    <Image
                        src={logoImage}
                        alt="SRZA OS"
                        width={24}
                        height={24}
                        className="object-contain shrink-0"
                        style={{ width: 24, height: 24 }}
                    />
                </div>
                <span className="text-xs text-gray-500 shrink-0">v1.0</span>
            </div>

            <div className="flex-1 min-h-0 flex">
                {/* Left column: Applications */}
                <div className="flex-1 min-w-0 min-h-0 flex flex-col border-r border-gray-700/50">
                    <div className="shrink-0 px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        Applications
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto py-1">
                        {leftApps.map((app) => (
                            <button
                                key={app.id}
                                onClick={(e) =>
                                    openAppFromElement(app.id, e.currentTarget)
                                }
                                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-200 hover:bg-[#FFE083]/10 hover:text-[#FFE083] transition-colors text-left"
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
                </div>

                {/* Right column: Profile + Settings + Contact links + Power */}
                <div className="w-[220px] shrink-0 min-h-0 flex flex-col bg-[#191d20]">
                    {/* Profile */}
                    <div className="shrink-0 p-3 border-b border-gray-700/50 flex items-center gap-2.5">
                        <div
                            className="rounded-sm bg-[#FFE083]/15 border border-[#FFE083]/40 flex items-center justify-center shrink-0 overflow-hidden p-1"
                            style={{ width: 38, height: 38 }}
                        >
                            <Image
                                src={logoImage}
                                alt="SRZA"
                                width={28}
                                height={28}
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <div className="min-w-0">
                            <div className="text-sm font-semibold text-gray-100 truncate">
                                Sobhan
                            </div>
                            <div className="text-xs text-gray-500 truncate">
                                Full-Stack Developer
                            </div>
                        </div>
                    </div>

                    {/* Settings button */}
                    <div className="shrink-0 p-2 border-b border-gray-700/50">
                        <button
                            onClick={(e) =>
                                openAppFromElement("settings", e.currentTarget)
                            }
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-sm text-sm text-gray-200 hover:bg-[#FFE083]/10 hover:text-[#FFE083] transition-colors"
                        >
                            <SettingsIcon size={18} className="shrink-0" />
                            <span>Settings</span>
                        </button>
                    </div>

                    {/* Contact links section below Settings */}
                    <div className="flex-1 min-h-0 overflow-y-auto py-1">
                        <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Contact & Links
                        </div>
                        {CONTACT_LINKS.map((link) => {
                            const Icon = link.Icon;
                            const isExternal = link.href.startsWith("http");
                            return (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    target={isExternal ? "_blank" : undefined}
                                    rel={isExternal ? "noopener noreferrer" : undefined}
                                    className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 hover:text-[#FFE083] transition-colors"
                                >
                                    <span
                                        className="flex items-center justify-center shrink-0"
                                        style={{ width: 18, height: 18 }}
                                    >
                                        <Icon size={15} />
                                    </span>
                                    <span className="truncate">{link.label}</span>
                                </a>
                            );
                        })}
                    </div>

                    {/* Shut down */}
                    <div className="shrink-0 p-2 border-t border-gray-700/50 bg-[#15181b]">
                        <button
                            onClick={onPower}
                            className="w-full flex items-center justify-center gap-2 h-9 rounded-sm bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-xs font-medium text-red-300 hover:text-red-200 transition-colors"
                        >
                            <PowerIcon size={14} />
                            <span>Shut down</span>
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}