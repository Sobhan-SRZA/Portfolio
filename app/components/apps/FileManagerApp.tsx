"use client";

import { useWindowStore } from "../../store/useWindowStore";
import { APP_LIST, appToWindowState, type SourceRect } from "@/app/lib/apps";

export function FileManagerApp() {
    const openWindow = useWindowStore((s) => s.openWindow);

    return (
        <div className="text-gray-200 h-full">
            <div className="text-xs text-gray-500 mb-3 pb-2 border-b border-gray-700/40">
                /home/srza
            </div>

            <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(auto-fill, 80px)" }}>
                {APP_LIST.map((app) => (
                    <button
                        key={app.id}
                        onDoubleClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const sourceRect: SourceRect = {
                                x: rect.left, y: rect.top,
                                width: rect.width, height: rect.height,
                            };
                            openWindow(appToWindowState(app, sourceRect));
                        }}
                        title={`Double-click to open ${app.title}`}
                        className="flex flex-col items-center justify-center gap-1 p-2 rounded hover:bg-white/10 cursor-default select-none transition-colors"
                        style={{ width: 80, height: 84 }}
                    >
                        <app.Icon size={32} className="drop-shadow-md pointer-events-none" />
                        <span className="text-[10px] text-gray-200 font-medium text-center leading-tight pointer-events-none truncate w-full">
                            {app.title}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}