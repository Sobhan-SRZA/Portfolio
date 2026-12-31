"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useWindowStore } from "../store/useWindowStore";
import { StartMenu } from "./StartMenu";
import { PowerDialog } from "./PowerDialog";
import { MenuIcon, VolumeIcon, NetworkIcon } from "./icons/OSIcons";
import { APPS, type AppId } from "../lib/apps";

export function Panel() {
    const [isStartOpen, setStartOpen] = useState(false);
    const [showPowerDialog, setShowPowerDialog] = useState(false);

    const windows = useWindowStore((s) => s.windows);
    const activeWindowId = useWindowStore((s) => s.activeWindowId);
    const focusWindow = useWindowStore((s) => s.focusWindow);
    const minimizeWindow = useWindowStore((s) => s.minimizeWindow);

    const [currentTime, setCurrentTime] = useState<string | null>(null);

    useEffect(() => {
        const updateTime = () => {
            setCurrentTime(
                new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
            );
        };
        updateTime();
        const interval = setInterval(updateTime, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <div className="absolute bottom-0 left-0 right-0 h-12 bg-[#1a1d1f]/95 border-t border-gray-700/60 flex items-center gap-2 px-2 z-50 backdrop-blur-sm">
                {/* Start button */}
                <button
                    data-start-menu-trigger
                    onClick={() => setStartOpen(!isStartOpen)}
                    className="flex items-center gap-2 px-3 h-9 rounded-sm bg-[#FFE083]/10 hover:bg-[#FFE083]/20 text-[#FFE083] text-sm font-medium transition-colors shrink-0"
                >
                    <MenuIcon size={18} />
                    <span className="hidden sm:inline">Menu</span>
                </button>

                <div className="w-px h-6 bg-gray-700 shrink-0" />

                {/* Taskbar: running apps */}
                <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto">
                    {windows.map((win) => {
                        const isActive = activeWindowId === win.id && !win.isMinimized;
                        const isMinimized = win.isMinimized;
                        const app = APPS[win.id as AppId];
                        const IconComp = app?.Icon;

                        return (
                            <button
                                key={win.id}
                                data-taskbar-button={win.id}
                                onClick={() => {
                                    if (isMinimized) focusWindow(win.id);
                                    else if (isActive) minimizeWindow(win.id);
                                    else focusWindow(win.id);
                                }}
                                title={win.title}
                                className={`relative flex items-center gap-2 px-3 h-9 rounded-sm text-sm max-w-[180px] shrink-0 transition-colors ${isActive
                                        ? "bg-[#FFE083]/25 text-[#FFE083] border border-[#FFE083]/50"
                                        : isMinimized
                                            ? "bg-gray-800/50 text-gray-500 border border-gray-700/40"
                                            : "bg-gray-700/50 text-gray-300 border border-gray-700/60 hover:bg-gray-600/60"
                                    }`}
                            >
                                {IconComp ? (
                                    <IconComp size={18} />
                                ) : (
                                    <span className="shrink-0">{win.icon}</span>
                                )}
                                <span className="truncate">{win.title}</span>
                                {(isActive || isMinimized) && (
                                    <span
                                        className={`absolute -bottom-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-t ${isActive ? "bg-[#FFE083]" : "bg-gray-500"
                                            }`}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* System tray */}
                <div className="flex items-center gap-2.5 text-gray-300 text-sm shrink-0">
                    <VolumeIcon size={16} />
                    <NetworkIcon size={16} />
                    <span className="font-mono text-xs sm:text-sm tabular-nums">
                        {currentTime ?? "--:--"}
                    </span>
                </div>
            </div>

            <AnimatePresence>
                {isStartOpen && (
                    <StartMenu
                        onClose={() => setStartOpen(false)}
                        onPower={() => {
                            setStartOpen(false);
                            setShowPowerDialog(true);
                        }}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showPowerDialog && (
                    <PowerDialog onCancel={() => setShowPowerDialog(false)} />
                )}
            </AnimatePresence>
        </>
    );
}