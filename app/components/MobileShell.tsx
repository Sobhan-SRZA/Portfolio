"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, Wifi, Signal, BatteryFull } from "lucide-react";
import { useWindowStore } from "@/app/store/useWindowStore";
import { useSettingsStore } from "@/app/store/useSettingsStore";
import { APP_LIST, APPS, appToWindowState, type AppId } from "@/app/lib/apps";

export function MobileShell() {
    const windows = useWindowStore((s) => s.windows);
    const activeWindowId = useWindowStore((s) => s.activeWindowId);
    const openWindow = useWindowStore((s) => s.openWindow);
    const closeWindow = useWindowStore((s) => s.closeWindow);
    const focusWindow = useWindowStore((s) => s.focusWindow);
    const pinnedApps = useSettingsStore((s) => s.pinnedApps);

    const [time, setTime] = useState<string | null>(null);

    useEffect(() => {
        const update = () =>
            setTime(
                new Date().toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                })
            );
        update();
        const id = setInterval(update, 30000);
        return () => clearInterval(id);
    }, []);

    const activeWin = windows.find((w) => w.id === activeWindowId) ?? null;
    const activeApp = activeWin ? APPS[activeWin.id as AppId] : null;

    // در موبایل همه اپ‌ها (از جمله Settings) در گرید خانه هستند
    const homeApps = APP_LIST;

    const openApp = (appId: AppId) => {
        const app = APPS[appId];
        if (!app) return;

        // فلسفه‌ی موبایل: فقط یک اپ باز در هر لحظه
        for (const w of windows) {
            if (w.id !== appId) closeWindow(w.id);
        }
        const existing = windows.find((w) => w.id === appId);
        if (existing) focusWindow(appId);
        else openWindow(appToWindowState(app));
    };

    const goHome = () => {
        for (const w of windows) closeWindow(w.id);
    };

    return (
        <div
            className="relative w-full h-[100dvh] overflow-hidden bg-os-bg flex flex-col"
            style={{
                paddingTop: "env(safe-area-inset-top)",
                paddingBottom: "env(safe-area-inset-bottom)",
            }}
        >
            {/* Status bar */}
            <div className="shrink-0 h-9 px-4 flex items-center justify-between text-[11px] font-medium text-os-text z-50 pointer-events-none">
                <span className="font-mono tabular-nums">{time ?? "--:--"}</span>
                <div className="flex items-center gap-1.5">
                    <Signal size={13} />
                    <Wifi size={13} />
                    <BatteryFull size={15} />
                </div>
            </div>

            {/* Main area */}
            <div className="flex-1 relative overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                    {activeWin && activeApp ? (
                        <motion.div
                            key={`app-${activeWin.id}`}
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.94 }}
                            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                            className="absolute inset-0 bg-os-window flex flex-col"
                        >
                            {/* App header */}
                            <div className="shrink-0 flex items-center gap-1 px-2 py-1.5 border-b border-os-border bg-os-panel/90 backdrop-blur-md">
                                <button
                                    type="button"
                                    onClick={goHome}
                                    aria-label="Back"
                                    className="w-9 h-9 flex items-center justify-center rounded-full text-os-text hover:bg-accent/15 active:bg-accent/25 transition-colors"
                                >
                                    <ChevronLeft size={22} />
                                </button>
                                <div className="flex items-center gap-2 min-w-0">
                                    <activeApp.Icon size={18} />
                                    <span className="text-sm font-medium text-os-text truncate">
                                        {activeApp.title}
                                    </span>
                                </div>
                            </div>

                            {/* App content */}
                            <div className="flex-1 overflow-auto overscroll-contain p-4">
                                {activeWin.content}
                            </div>

                            {/* Home indicator (iOS style) */}
                            <div className="shrink-0 pt-1 pb-2 flex justify-center">
                                <button
                                    type="button"
                                    onClick={goHome}
                                    aria-label="Home"
                                    className="w-32 h-1.5 rounded-full bg-os-text/40 active:bg-os-text/60 transition-colors"
                                />
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="home"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="absolute inset-0 overflow-y-auto overscroll-contain px-4 pt-1 pb-28"
                        >
                            {/* Greeting */}
                            <div className="mb-5 mt-1">
                                <h1 className="text-2xl font-semibold text-os-text">
                                    SRZA OS
                                </h1>
                                <p className="text-xs text-os-muted mt-0.5">
                                    Personal Portfolio System
                                </p>
                            </div>

                            {/* App grid */}
                            <div className="grid grid-cols-4 gap-x-3 gap-y-5">
                                {homeApps.map((app) => (
                                    <button
                                        key={app.id}
                                        type="button"
                                        onClick={() => openApp(app.id)}
                                        className="flex flex-col items-center gap-1.5 group"
                                    >
                                        <div className="w-[58px] h-[58px] rounded-2xl bg-os-card border border-os-border flex items-center justify-center shadow-sm group-active:scale-95 transition-transform">
                                            <app.Icon size={28} />
                                        </div>
                                        <span className="text-[11px] text-os-text leading-tight text-center truncate w-full">
                                            {app.title}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Dock — only on home */}
            {!activeWin && (
                <div className="shrink-0 px-4 pb-2">
                    <div className="flex items-center justify-center gap-2 p-2 rounded-3xl bg-os-panel/80 backdrop-blur-xl border border-os-border shadow-2xl">
                        {pinnedApps.slice(0, 4).map((appId) => {
                            const app = APPS[appId as AppId];
                            if (!app) return null;
                            return (
                                <button
                                    key={appId}
                                    type="button"
                                    onClick={() => openApp(appId as AppId)}
                                    aria-label={app.title}
                                    className="w-12 h-12 rounded-2xl bg-os-card border border-os-border flex items-center justify-center active:scale-95 transition-transform"
                                >
                                    <app.Icon size={24} />
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}