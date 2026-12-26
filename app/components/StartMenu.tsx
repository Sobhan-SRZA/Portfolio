"use client";

import { useEffect, useRef } from "react";
import { useWindowStore } from "../store/useWindowStore";
import { APP_LIST, appToWindowState, type SourceRect } from "../lib/apps";

export function StartMenu({ onClose }: { onClose: () => void }) {
    const openWindow = useWindowStore((s) => s.openWindow);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: PointerEvent) => {
            const target = e.target;
            if (!(target instanceof Element))
                return;

            // کلیک داخل خود منو → نبند
            if (menuRef.current?.contains(target))
                return;

            // کلیک روی دکمه‌ی بازکننده‌ی منو → Panel خودش toggle می‌کنه
            if (target.closest("[data-start-menu-trigger]"))
                return;

            onClose();
        };

        // ✅ capture phase: قبل از هر handler دیگه‌ای (از جمله pointerdown آیکون‌ها)
        document.addEventListener("pointerdown", handler, true);
        return () => document.removeEventListener("pointerdown", handler, true);
    }, [onClose]);

    return (
        <div
            ref={menuRef}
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
                                x: rect.left, y: rect.top,
                                width: rect.width, height: rect.height,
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
        </div>
    );
}