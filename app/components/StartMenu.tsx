"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useWindowStore } from "../store/useWindowStore";
import { APP_LIST, APPS, appToWindowState, type AppId, type SourceRect } from "../lib/apps";
import { PowerIcon } from "./icons/OSIcons";

interface StartMenuProps {
    onClose: () => void;
    onPower: () => void;
}

const QUICK_LINKS: AppId[] = [
    "settings",
    "terminal",
    "files",
    "projects",
    "contact",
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

    const openAppFromElement = (
        appId: AppId,
        el: HTMLElement
    ) => {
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
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            style={{
                transformOrigin: "bottom left",
                width: "min(560px, calc(100vw - 1rem))",
                height: "min(420px, calc(100vh - 5rem))",
            }}
            className="absolute bottom-12 left-2 bg-[#1e2226] border border-gray-600/60 rounded-md shadow-2xl z-[70] overflow-hidden flex flex-col"
        >
            {/* Header bar */}
            <div className="shrink-0 px-3 py-2 bg-[#2d3436] border-b border-gray-700/50 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-200 truncate">
                    SRZA OS Menu
                </span>
                <span className="text-xs text-gray-500 shrink-0">v1.0</span>
            </div>

            {/* Windows 7 two-column layout */}
            <div className="flex-1 min-h-0 flex">
                {/* Left column: Applications */}
                <div className="flex-1 min-w-0 min-h-0 flex flex-col border-r border-gray-700/50">
                    <div className="shrink-0 px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        Applications
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto py-1">
                        {APP_LIST.map((app) => (
                            <button
                                key={app.id}
                                onClick={(e) =>
                                    openAppFromElement(app.id, e.currentTarget)
                                }
                                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-200 hover:bg-[#FFE083]/10 hover:text-[#FFE083] transition-colors text-left"
                            >
                                <div className="w-7 h-7 flex items-center justify-center shrink-0">
                                    <app.Icon size={20} />
                                </div>
                                <span className="truncate">{app.title}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right column: Profile + Menu links + Power */}
                <div className="w-44 sm:w-48 shrink-0 min-h-0 flex flex-col bg-[#191d20]">
                    {/* User header */}
                    <div className="shrink-0 p-3 border-b border-gray-700/50 flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-sm bg-[#FFE083]/15 border border-[#FFE083]/40 flex items-center justify-center text-xs font-bold text-[#FFE083] shrink-0">
                            SRZA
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

                    {/* Menu links / shortcuts */}
                    <div className="flex-1 min-h-0 overflow-y-auto py-1">
                        <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Menu Links
                        </div>
                        {QUICK_LINKS.map((appId) => {
                            const app = APPS[appId];
                            return (
                                <button
                                    key={appId}
                                    onClick={(e) =>
                                        openAppFromElement(
                                            appId,
                                            e.currentTarget
                                        )
                                    }
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs sm:text-sm text-gray-300 hover:bg-white/5 hover:text-[#FFE083] transition-colors text-left"
                                >
                                    <app.Icon size={16} className="shrink-0" />
                                    <span className="truncate">
                                        {app.title}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Shut down */}
                    <div className="shrink-0 p-2 border-t border-gray-700/50 bg-[#15181b]">
                        <button
                            onClick={onPower}
                            className="w-full flex items-center justify-center gap-2 h-9 rounded-sm bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-xs sm:text-sm font-medium text-red-300 hover:text-red-200 transition-colors"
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