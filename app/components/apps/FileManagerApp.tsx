"use client";

import { useWindowStore } from "../../store/useWindowStore";
import { APP_LIST, appToWindowState, type SourceRect } from "@/app/lib/apps";

export function FileManagerApp() {
    const openWindow = useWindowStore((s) => s.openWindow);
    const visibleApps = APP_LIST.filter((app) => app.id !== "settings");

    return (
        <div className="text-gray-200 h-full">
            <div className="text-sm text-gray-500 mb-3 pb-2 border-b border-gray-700/40">
                /home/srza
            </div>

            <div
                className="grid gap-2"
                style={{ gridTemplateColumns: "repeat(auto-fill, 92px)" }}
            >
                {visibleApps.map((app) => (
                    <button
                        key={app.id}
                        onDoubleClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const sourceRect: SourceRect = {
                                x: rect.left,
                                y: rect.top,
                                width: rect.width,
                                height: rect.height,
                            };
                            openWindow(appToWindowState(app, sourceRect));
                        }}
                        title={`Double-click to open ${app.title}`}
                        className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded hover:bg-white/10 cursor-default select-none transition-colors"
                        style={{ width: 92, height: 96 }}
                    >
                        <app.Icon size={36} className="drop-shadow-md pointer-events-none" />
                        <span className="text-xs text-gray-200 font-medium text-center leading-tight pointer-events-none truncate w-full">
                            {app.title}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}