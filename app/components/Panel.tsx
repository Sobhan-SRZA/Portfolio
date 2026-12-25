"use client";
import { useEffect, useState } from "react";
import { useWindowStore } from "../store/useWindowStore";
import { StartMenu } from "./StartMenu";
import {
    MenuIcon, VolumeIcon, NetworkIcon,
} from "./icons/OSIcons";

import { APPS, APP_LIST, appToWindowState } from "../lib/apps";

const quickLaunch = ["about", "projects", "terminal", "files"] as const;

export function Panel() {
    const [isStartOpen, setStartOpen] = useState(false);
    const windows = useWindowStore((s) => s.windows);
    const focusWindow = useWindowStore((s) => s.focusWindow);
    const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
    const openWindow = useWindowStore((s) => s.openWindow);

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
            <div className="absolute bottom-0 left-0 right-0 h-10 bg-[#1a1d1f]/95 border-t border-gray-700/60 flex items-center justify-between px-2 z-50 backdrop-blur-sm">
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setStartOpen(!isStartOpen)}
                        className="flex items-center gap-1.5 px-2 h-8 rounded-sm bg-[#FFE083]/10 hover:bg-[#FFE083]/20 text-[#FFE083] text-xs font-medium transition-colors"
                    >
                        <MenuIcon size={16} />
                        <span className="hidden sm:inline">Menu</span>
                    </button>

                    <div className="w-px h-5 bg-gray-700 mx-1" />

                    {APP_LIST.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                const win = windows.find((w) => w.id === item.id);
                                if (win) {
                                    win.isMinimized ? focusWindow(win.id) : minimizeWindow(win.id);
                                } else {
                                    openWindow(appToWindowState(APPS[item.id]));
                                }
                            }}
                            className="w-8 h-8 flex items-center justify-center rounded-sm hover:bg-white/10 transition-colors"
                            title={item.title}
                        >
                            <item.Icon size={18} />
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2 text-gray-300 text-xs">
                    <VolumeIcon size={14} />
                    <NetworkIcon size={14} />
                    <span className="font-mono text-[11px] tabular-nums">
                        {currentTime ?? "--:--"}
                    </span>
                </div>
            </div>

            {isStartOpen && <StartMenu onClose={() => setStartOpen(false)} />}
        </>
    );
}