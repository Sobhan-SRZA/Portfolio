"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useWindowStore } from "../store/useWindowStore";
import { APP_LIST, appToWindowState, type SourceRect } from "../lib/apps";
import {
    PowerIcon,
    GithubIcon,
} from "./icons/OSIcons";
import {
    useSettingsStore,
    MIN_FONT_SIZE,
    MAX_FONT_SIZE,
    DEFAULT_FONT_SIZE,
} from "../store/useSettingsStore";

interface StartMenuProps {
    onClose: () => void;
    onPower: () => void;
}

const FONT_PRESETS = [
    { label: "S", size: 14 },
    { label: "M", size: 16 },
    { label: "L", size: 18 },
    { label: "XL", size: 20 },
];

export function StartMenu({ onClose, onPower }: StartMenuProps) {
    const openWindow = useWindowStore((s) => s.openWindow);
    const fontSize = useSettingsStore((s) => s.fontSize);
    const setFontSize = useSettingsStore((s) => s.setFontSize);
    const resetSettings = useSettingsStore((s) => s.resetSettings);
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

    return (
        <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            style={{ transformOrigin: "bottom left" }}
            className="absolute bottom-12 left-2 w-[480px] max-w-[calc(100vw-1rem)] bg-[#1e2226] border border-gray-600/60 rounded-md shadow-2xl z-50 overflow-hidden flex flex-col"
        >
            {/* Header bar */}
            <div className="px-3 py-2 bg-[#2d3436] border-b border-gray-700/50 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-200">SRZA OS Menu</span>
                <span className="text-xs text-gray-500">v1.0</span>
            </div>

            {/* Windows 7 two-column layout */}
            <div className="flex h-[380px] max-h-[60vh]">
                {/* Left column: Applications */}
                <div className="flex-1 flex flex-col min-w-0 border-r border-gray-700/50">
                    <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        Applications
                    </div>
                    <div className="flex-1 overflow-y-auto py-1">
                        {APP_LIST.map((app) => (
                            <button
                                key={app.id}
                                onClick={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const sourceRect: SourceRect = {
                                        x: rect.left,
                                        y: rect.top,
                                        width: rect.width,
                                        height: rect.height,
                                    };
                                    openWindow(appToWindowState(app, sourceRect));
                                    onClose();
                                }}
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

                {/* Right column: Profile + Settings + Power (like Windows 7) */}
                <div className="w-52 shrink-0 flex flex-col bg-[#191d20]">
                    {/* User header */}
                    <div className="p-3 border-b border-gray-700/50 flex items-center gap-2.5">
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

                    {/* Font size settings */}
                    <div className="p-3 border-b border-gray-700/50 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-gray-300">
                                Font Size
                            </span>
                            <span className="text-xs font-mono text-[#FFE083]">
                                {fontSize}px
                            </span>
                        </div>

                        {/* Slider */}
                        <input
                            type="range"
                            min={MIN_FONT_SIZE}
                            max={MAX_FONT_SIZE}
                            step={1}
                            value={fontSize}
                            onChange={(e) => setFontSize(Number(e.target.value))}
                            className="w-full accent-[#FFE083] cursor-pointer"
                            aria-label="Font size"
                        />

                        {/* - / + buttons */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setFontSize(fontSize - 1)}
                                disabled={fontSize <= MIN_FONT_SIZE}
                                className="flex-1 h-7 rounded-sm bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-sm text-gray-200 transition-colors"
                                title="Decrease font size"
                            >
                                A-
                            </button>
                            <button
                                onClick={() => setFontSize(fontSize + 1)}
                                disabled={fontSize >= MAX_FONT_SIZE}
                                className="flex-1 h-7 rounded-sm bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-sm text-gray-200 transition-colors"
                                title="Increase font size"
                            >
                                A+
                            </button>
                        </div>

                        {/* Presets */}
                        <div className="grid grid-cols-4 gap-1">
                            {FONT_PRESETS.map((preset) => (
                                <button
                                    key={preset.label}
                                    onClick={() => setFontSize(preset.size)}
                                    className={`h-7 rounded-sm text-xs font-medium transition-colors ${fontSize === preset.size
                                            ? "bg-[#FFE083]/20 text-[#FFE083] border border-[#FFE083]/50"
                                            : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
                                        }`}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        {fontSize !== DEFAULT_FONT_SIZE && (
                            <button
                                onClick={resetSettings}
                                className="w-full text-[11px] text-gray-500 hover:text-gray-300 underline transition-colors text-left"
                            >
                                Reset to default ({DEFAULT_FONT_SIZE}px)
                            </button>
                        )}
                    </div>

                    {/* Quick links */}
                    <div className="flex-1 py-1 overflow-y-auto">
                        <a
                            href="https://srza.ir"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-white/5 hover:text-[#FFE083] transition-colors"
                        >
                            <span className="w-4 h-4 flex items-center justify-center">🌐</span>
                            <span>srza.ir</span>
                        </a>
                        <a
                            href="https://github.com/Sobhan-SRZA"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-white/5 hover:text-[#FFE083] transition-colors"
                        >
                            <GithubIcon size={16} />
                            <span>GitHub</span>
                        </a>
                    </div>

                    {/* Shut down button (Windows 7 style bottom right) */}
                    <div className="p-2 border-t border-gray-700/50 bg-[#15181b]">
                        <button
                            onClick={onPower}
                            className="w-full flex items-center justify-center gap-2 h-8 rounded-sm bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-xs font-medium text-red-300 hover:text-red-200 transition-colors"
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