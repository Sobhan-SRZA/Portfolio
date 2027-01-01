"use client";

import { useMemo, useState } from "react";
import { useWindowStore } from "../../store/useWindowStore";
import { APP_LIST, appToWindowState, type SourceRect } from "@/app/lib/apps";
import { FolderOpen, Grid2X2, List, Home } from "lucide-react";

type ViewMode = "icons" | "list";

export function FileManagerApp() {
    const openWindow = useWindowStore((s) => s.openWindow);
    const visibleApps = useMemo(
        () => APP_LIST.filter((app) => app.id !== "settings" && app.id !== "files"),
        []
    );
    const [view, setView] = useState<ViewMode>("icons");
    const [selected, setSelected] = useState<string | null>(null);

    const openApp = (appId: string, el: HTMLElement) => {
        const app = APP_LIST.find((a) => a.id === appId);
        if (!app) return;
        const rect = el.getBoundingClientRect();
        const sourceRect: SourceRect = {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
        };
        openWindow(appToWindowState(app, sourceRect));
    };

    return (
        <div className="flex flex-col h-full min-h-0 text-os-text">
            {/* Path bar */}
            <div className="shrink-0 flex items-center gap-2 pb-2 border-b border-os-border">
                <div className="flex items-center gap-1.5 flex-1 min-w-0 px-2 py-1.5 rounded-md border border-os-border bg-os-card-2 text-xs">
                    <Home size={12} className="text-accent shrink-0" />
                    <span className="text-os-muted">~</span>
                    <span className="text-os-border-strong">/</span>
                    <span className="font-mono text-os-text-2 truncate">home/srza</span>
                </div>
                <div className="flex rounded-md border border-os-border overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setView("icons")}
                        className={`p-1.5 ${
                            view === "icons"
                                ? "bg-accent/15 text-accent"
                                : "text-os-muted hover:bg-os-card"
                        }`}
                        title="Icons"
                    >
                        <Grid2X2 size={14} />
                    </button>
                    <button
                        type="button"
                        onClick={() => setView("list")}
                        className={`p-1.5 border-l border-os-border ${
                            view === "list"
                                ? "bg-accent/15 text-accent"
                                : "text-os-muted hover:bg-os-card"
                        }`}
                        title="List"
                    >
                        <List size={14} />
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-1.5 py-2 text-[11px] text-os-muted">
                <FolderOpen size={12} className="text-accent" />
                <span>{visibleApps.length} items</span>
                <span className="opacity-50">·</span>
                <span>Double-click to open</span>
            </div>

            {view === "icons" ? (
                <div
                    className="flex-1 min-h-0 overflow-auto grid gap-1 content-start"
                    style={{ gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))" }}
                >
                    {visibleApps.map((app) => (
                        <button
                            key={app.id}
                            type="button"
                            onClick={() => setSelected(app.id)}
                            onDoubleClick={(e) => openApp(app.id, e.currentTarget)}
                            title={`Double-click to open ${app.title}`}
                            className={`flex flex-col items-center justify-center gap-1.5 p-2 rounded-md cursor-default select-none transition-colors ${
                                selected === app.id
                                    ? "bg-accent/15 ring-1 ring-accent/50"
                                    : "hover:bg-accent/10"
                            }`}
                        >
                            <app.Icon size={32} className="drop-shadow-md pointer-events-none" />
                            <span className="text-[11px] text-os-text font-medium text-center leading-tight pointer-events-none line-clamp-2 w-full">
                                {app.title}
                            </span>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="flex-1 min-h-0 overflow-auto rounded-md border border-os-border">
                    <table className="w-full text-xs">
                        <thead className="sticky top-0 bg-os-panel border-b border-os-border text-os-muted">
                            <tr>
                                <th className="text-left font-medium px-3 py-2">Name</th>
                                <th className="text-left font-medium px-3 py-2 w-24">Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleApps.map((app) => (
                                <tr
                                    key={app.id}
                                    onClick={() => setSelected(app.id)}
                                    onDoubleClick={(e) =>
                                        openApp(app.id, e.currentTarget as unknown as HTMLElement)
                                    }
                                    className={`cursor-default border-b border-os-border/50 ${
                                        selected === app.id
                                            ? "bg-accent/10"
                                            : "hover:bg-accent/5"
                                    }`}
                                >
                                    <td className="px-3 py-2">
                                        <div className="flex items-center gap-2">
                                            <app.Icon size={16} />
                                            <span className="font-medium">{app.title}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 text-os-muted">Application</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
