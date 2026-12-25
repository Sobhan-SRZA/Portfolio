"use client";

import { useEffect, useState } from "react";
import { useWindowStore } from "../store/useWindowStore";
import { StartMenu } from "./StartMenu";

export function Panel() {
    const [isStartOpen, setStartOpen] = useState(false);
    const windows = useWindowStore((s) => s.windows);
    const focusWindow = useWindowStore((s) => s.focusWindow);
    const minimizeWindow = useWindowStore((s) => s.minimizeWindow);

    const quickLaunch = [
        { id: "about", icon: "👤", title: "About" },
        { id: "projects", icon: "📁", title: "Projects" },
        { id: "contact", icon: "✉️", title: "Contact" },
    ];

    const [currentTime, setCurrentTime] = useState<string | null>(null);

    useEffect(() => {
        const updateTime = () => {
            setCurrentTime(
                new Date().toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                })
            );
        };

        updateTime();
        const interval = setInterval(updateTime, 30000);

        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <div className="absolute bottom-0 left-0 right-0 h-10 bg-[#1a1d1f]/95 border-t border-gray-700/60 flex items-center justify-between px-2 z-50 backdrop-blur-sm">
                {/* سمت چپ: منوی شروع + Quick Launch */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setStartOpen(!isStartOpen)}
                        className="flex items-center gap-1.5 px-3 h-8 rounded-sm bg-[#FFE083]/10 hover:bg-[#FFE083]/20 text-[#FFE083] text-xs font-medium transition-colors"
                    >
                        <span>⊞</span>
                        <span className="hidden sm:inline">Menu</span>
                    </button>

                    <div className="w-px h-5 bg-gray-700 mx-1" />

                    {quickLaunch.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                const win = windows.find((w) => w.id === item.id);
                                if (win) {
                                    win.isMinimized ? focusWindow(win.id) : minimizeWindow(win.id);
                                }
                            }}
                            className="w-8 h-8 flex items-center justify-center rounded-sm hover:bg-white/10 text-lg transition-colors"
                            title={item.title}
                        >
                            {item.icon}
                        </button>
                    ))}
                </div>

                {/* سمت راست: System Tray */}
                <div className="flex items-center gap-2 text-gray-300 text-xs">
                    <span className="hidden md:inline">🔊</span>
                    <span className="hidden md:inline">📶</span>
                    <span className="font-mono text-[11px] tabular-nums">
                        {currentTime ?? "--:--"}
                    </span>
                </div>
            </div>

            {isStartOpen && <StartMenu onClose={() => setStartOpen(false)} />}
        </>
    );
}