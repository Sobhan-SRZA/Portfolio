"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useWindowStore } from "../store/useWindowStore";
import { APP_LIST, appToWindowState, type SourceRect } from "../lib/apps";
import { PowerIcon } from "./icons/OSIcons";

interface StartMenuProps {
    onClose: () => void;
    onPower: () => void;
}

export function StartMenu({ onClose, onPower }: StartMenuProps) {
    const openWindow = useWindowStore((s) => s.openWindow);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: PointerEvent) => {
            const target = e.target;
            if (!(target instanceof Element))
                return;

            if (menuRef.current?.contains(target))
                return;

            if (target.closest("[data-start-menu-trigger]"))
                return;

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
            className="absolute bottom-10 left-2 w-72 bg-[#1e2226] border border-gray-600/60 rounded-md shadow-2xl z-50 overflow-hidden"
        >
            <div className="px-3 py-2 bg-[#2d3436] border-b border-gray-700/50">
                <span className="text-xs font-semibold text-gray-200">Applications</span>
            </div>

            <div className="py-1 max-h-96 overflow-y-auto">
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
                        className="w-full flex items-center gap-3 px-3 py-2 text-xs text-gray-200 hover:bg-[#FFE083]/10 hover:text-[#FFE083] transition-colors text-left"
                    >
                        <div className="w-6 h-6 flex items-center justify-center shrink-0">
                            <app.Icon size={18} />
                        </div>
                        <span>{app.title}</span>
                    </button>
                ))}
            </div>

            {/* Power footer */}
            <div className="border-t border-gray-700/50 px-2 py-1.5 flex items-center justify-between bg-[#1a1d1f]/50">
                <span className="text-[10px] text-gray-500">SRZA OS</span>
                <button
                    onClick={onPower}
                    title="Power"
                    className="flex items-center gap-1 px-2 py-1 rounded-sm text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                >
                    <PowerIcon size={14} />
                </button>
            </div>
        </motion.div>
    );
}