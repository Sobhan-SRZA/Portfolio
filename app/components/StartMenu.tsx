"use client";

import { useWindowStore } from "../store/useWindowStore";
import { MenuIcon } from "./icons/OSIcons";

import { APP_LIST, appToWindowState } from "../lib/apps";

export function StartMenu({ onClose }: { onClose: () => void }) {
    const openWindow = useWindowStore((s) => s.openWindow);

    return (
        <div
            className="absolute bottom-10 left-2 w-80 bg-[#1e2226] border border-gray-600/60 rounded-sm shadow-2xl z-50 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex items-center gap-2 px-3 py-2 bg-[#2d3436] border-b border-gray-700/50">
                <MenuIcon size={18} />
                <span className="text-xs font-semibold text-gray-200">Linux Lite Menu</span>
            </div>

            <div className="p-2 grid grid-cols-2 gap-1">
                {APP_LIST.map((app) => (
                    <button
                        key={app.id}
                        onClick={() => { openWindow(appToWindowState(app)); onClose(); }}
                        className="flex flex-col items-center gap-1 p-2 rounded-sm hover:bg-[#FFE083]/10 transition-colors"
                    >
                        <app.Icon size={24} />
                        <span className="text-[10px] text-gray-300">{app.title}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}