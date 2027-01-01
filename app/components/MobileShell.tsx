// app/components/MobileShell.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ChevronLeft,
    Wifi,
    Signal,
    BatteryFull,
    Settings as SettingsIcon,
    Moon,
    Sun,
} from "lucide-react";
import { useWindowStore } from "@/app/store/useWindowStore";
import { useSettingsStore } from "@/app/store/useSettingsStore";
import { APP_LIST, APPS, appToWindowState, type AppId } from "@/app/lib/apps";
import { loadJSON, saveJSON } from "@/app/lib/storage";

const LONG_PRESS_MS = 450;
const ORDER_KEY = "mobileAppOrder";

type DragState = {
    appId: AppId;
    fromIndex: number;
    targetIndex: number;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
    pointerId: number;
};

export function MobileShell() {
    const windows = useWindowStore((s) => s.windows);
    const activeWindowId = useWindowStore((s) => s.activeWindowId);
    const openWindow = useWindowStore((s) => s.openWindow);
    const closeWindow = useWindowStore((s) => s.closeWindow);
    const focusWindow = useWindowStore((s) => s.focusWindow);

    const theme = useSettingsStore((s) => s.theme);
    const logoSrc = theme === "light" ? "/logo-light.png" : "/logo-dark.png";
    const setTheme = useSettingsStore((s) => s.setTheme);
    const pinnedApps = useSettingsStore((s) => s.pinnedApps);

    const [time, setTime] = useState<string | null>(null);
    const [quickOpen, setQuickOpen] = useState(false);
    const [jiggle, setJiggle] = useState(false);
    const [order, setOrder] = useState<AppId[]>(() =>
        APP_LIST.filter((a) => a.id !== "settings").map((a) => a.id as AppId)
    );
    const [drag, setDrag] = useState<DragState | null>(null);

    const gridRef = useRef<HTMLDivElement>(null);
    const longPressTimer = useRef<number | null>(null);
    const pullStart = useRef<number | null>(null);
    const startPoint = useRef<{ x: number; y: number } | null>(null);
    const movedTooFar = useRef(false);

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

    useEffect(() => {
        const saved = loadJSON<AppId[]>(ORDER_KEY, []);
        if (!saved || saved.length === 0) return;
        const valid = saved.filter((id) =>
            APP_LIST.some((a) => a.id === id && a.id !== "settings")
        );
        const missing = APP_LIST
            .filter((a) => a.id !== "settings")
            .map((a) => a.id as AppId)
            .filter((id) => !valid.includes(id));
        setOrder([...valid, ...missing]);
    }, []);

    useEffect(() => {
        saveJSON(ORDER_KEY, order);
    }, [order]);

    const homeApps = order
        .map((id) => APPS[id])
        .filter((a): a is NonNullable<typeof a> => !!a);

    const dockSource = pinnedApps.filter((id) => id !== "settings");
    const dockIds = (
        dockSource.length > 0
            ? dockSource
            : APP_LIST.filter((a) => a.id !== "settings").map((a) => a.id)
    ).slice(0, 4);
    const dockApps = dockIds
        .map((id) => APPS[id as AppId])
        .filter((a): a is NonNullable<typeof a> => !!a);

    const activeWin = windows.find((w) => w.id === activeWindowId) ?? null;
    const activeApp = activeWin ? APPS[activeWin.id as AppId] : null;

    const openApp = (appId: AppId) => {
        const app = APPS[appId];
        if (!app) return;
        for (const w of windows) {
            if (w.id !== appId) closeWindow(w.id);
        }
        const existing = windows.find((w) => w.id === appId);
        if (existing) focusWindow(appId);
        else openWindow(appToWindowState(app));
    };

    const goHome = () => {
        for (const w of windows) closeWindow(w.id);
        setJiggle(false);
    };

    const computeTargetIndex = (
        clientX: number,
        clientY: number,
        fallback: number
    ): number => {
        const grid = gridRef.current;
        if (!grid) return fallback;
        const rect = grid.getBoundingClientRect();
        const cols = 4;
        const firstIcon = grid.querySelector<HTMLElement>("[data-mobile-icon]");
        let cellW = rect.width / cols;
        let cellH = cellW * 1.15;
        if (firstIcon) {
            const ir = firstIcon.getBoundingClientRect();
            cellW = ir.width + 12;
            cellH = ir.height + 20;
        }
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const col = Math.max(0, Math.min(cols - 1, Math.floor(x / cellW)));
        const row = Math.max(0, Math.floor(y / cellH));
        return Math.max(0, Math.min(homeApps.length - 1, row * cols + col));
    };

    const onIconPointerDown = (appId: AppId, index: number) =>
        (e: ReactPointerEvent<HTMLButtonElement>) => {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            e.stopPropagation();

            const startX = e.clientX;
            const startY = e.clientY;
            const pointerId = e.pointerId;
            const target = e.currentTarget;

            try {
                target.setPointerCapture(pointerId);
            } catch { }

            startPoint.current = { x: startX, y: startY };
            movedTooFar.current = false;

            const beginDrag = () => {
                setDrag({
                    appId,
                    fromIndex: index,
                    targetIndex: index,
                    startX,
                    startY,
                    currentX: startX,
                    currentY: startY,
                    pointerId,
                });
            };

            if (jiggle) {
                e.preventDefault();
                beginDrag();
                return;
            }

            if (longPressTimer.current) window.clearTimeout(longPressTimer.current);
            longPressTimer.current = window.setTimeout(() => {
                longPressTimer.current = null;
                if (typeof navigator !== "undefined" && "vibrate" in navigator) {
                    try {
                        navigator.vibrate(10);
                    } catch { }
                }
                setJiggle(true);
                beginDrag();
            }, LONG_PRESS_MS);
        };

    const onIconPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
        if (!drag) {
            const start = startPoint.current;
            if (longPressTimer.current && start) {
                const dx = e.clientX - start.x;
                const dy = e.clientY - start.y;
                if (Math.hypot(dx, dy) > 10) {
                    window.clearTimeout(longPressTimer.current);
                    longPressTimer.current = null;
                    movedTooFar.current = true;
                }
            }
            return;
        }
        e.preventDefault();
        const targetIndex = computeTargetIndex(e.clientX, e.clientY, drag.fromIndex);
        setDrag((d) =>
            d ? { ...d, currentX: e.clientX, currentY: e.clientY, targetIndex } : null
        );
    };

    const onIconPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
        if (longPressTimer.current) {
            window.clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }

        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch { }

        if (drag) {
            const { fromIndex, targetIndex } = drag;
            if (fromIndex !== targetIndex) {
                setOrder((prev) => {
                    const next = [...prev];
                    const [item] = next.splice(fromIndex, 1);
                    next.splice(targetIndex, 0, item);
                    return next;
                });
            }
            setDrag(null);
            startPoint.current = null;
            movedTooFar.current = false;
            return;
        }

        if (!jiggle && !movedTooFar.current) {
            const appId = e.currentTarget.dataset.appId as AppId | undefined;
            if (appId) openApp(appId);
        }
        startPoint.current = null;
        movedTooFar.current = false;
    };

    const onStatusPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        pullStart.current = e.clientY;
        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch { }
    };

    const onStatusPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (pullStart.current === null) return;
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch { }
        const dy = e.clientY - pullStart.current;
        pullStart.current = null;
        if (dy > 40) setQuickOpen(true);
    };

    return (
        <div
            className="relative w-full h-[100dvh] overflow-hidden bg-os-bg flex flex-col"
            style={{
                paddingTop: "env(safe-area-inset-top)",
                paddingBottom: "env(safe-area-inset-bottom)",
            }}
        >
            <style>{`
                @keyframes srza-jiggle {
                    0%, 100% { transform: rotate(-1.5deg); }
                    50% { transform: rotate(1.5deg); }
                }
                .srza-jiggle { animation: srza-jiggle 0.28s ease-in-out infinite; }
            `}</style>

            {/* Status bar — pull-down zone */}
            <div
                onPointerDown={onStatusPointerDown}
                onPointerUp={onStatusPointerUp}
                className="shrink-0 h-9 px-4 flex items-center justify-between text-[11px] font-medium text-os-text z-50 select-none touch-none"
            >
                <span className="font-mono tabular-nums">{time ?? "--:--"}</span>
                <div className="flex items-center gap-1.5">
                    <Signal size={13} />
                    <Wifi size={13} />
                    <BatteryFull size={15} />
                </div>
            </div>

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

                            <div className="flex-1 overflow-auto overscroll-contain p-4">
                                {activeWin.content}
                            </div>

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
                            onPointerDown={(e) => {
                                if (!jiggle) return;
                                const target = e.target as Element;
                                if (target.closest("[data-mobile-icon]")) return;
                                setJiggle(false);
                            }}
                        >
                            <div
                                ref={gridRef}
                                className="grid grid-cols-4 gap-x-3 gap-y-5"
                            >
                                {homeApps.map((app, index) => {
                                    const isDragged = drag?.appId === app.id;
                                    const isJiggling = jiggle && !isDragged;
                                    const tx =
                                        isDragged && drag
                                            ? drag.currentX - drag.startX
                                            : 0;
                                    const ty =
                                        isDragged && drag
                                            ? drag.currentY - drag.startY
                                            : 0;
                                    const scale = isDragged ? 1.1 : 1;

                                    return (
                                        <div
                                            key={app.id}
                                            style={{
                                                transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
                                                transition: isDragged
                                                    ? "none"
                                                    : "transform 120ms ease-out",
                                                zIndex: isDragged ? 30 : 1,
                                                position: "relative",
                                            }}
                                            className={isDragged ? "drop-shadow-2xl" : ""}
                                        >
                                            <button
                                                type="button"
                                                data-app-id={app.id}
                                                data-mobile-icon
                                                onPointerDown={onIconPointerDown(
                                                    app.id,
                                                    index
                                                )}
                                                onPointerMove={onIconPointerMove}
                                                onPointerUp={onIconPointerUp}
                                                onPointerCancel={onIconPointerUp}
                                                onContextMenu={(e) => e.preventDefault()}
                                                className={`flex flex-col items-center gap-1.5 w-full touch-none select-none ${isJiggling ? "srza-jiggle" : ""
                                                    }`}
                                            >
                                                <div className="w-[58px] h-[58px] rounded-2xl bg-os-card border border-os-border flex items-center justify-center shadow-sm">
                                                    <app.Icon size={28} />
                                                </div>
                                                <span className="text-[11px] text-os-text leading-tight text-center truncate w-full pointer-events-none">
                                                    {app.title}
                                                </span>
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Dock — iPhone style */}
            {!activeWin && dockApps.length > 0 && (
                <div className="shrink-0 px-4 pb-2 z-40">
                    <div className="flex items-center justify-around gap-2 p-2 rounded-3xl bg-os-panel/80 backdrop-blur-xl border border-os-border shadow-2xl">
                        {dockApps.map((app) => (
                            <button
                                key={app.id}
                                type="button"
                                onClick={() => openApp(app.id as AppId)}
                                aria-label={app.title}
                                className="w-14 h-14 rounded-2xl bg-os-card border border-os-border flex items-center justify-center active:scale-95 transition-transform"
                            >
                                <app.Icon size={26} />
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Quick settings — Android style pull-down */}
            <AnimatePresence>
                {quickOpen && (
                    <>
                        <motion.div
                            key="backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            onClick={() => setQuickOpen(false)}
                            className="absolute inset-0 z-[80] bg-black/40 backdrop-blur-sm"
                        />
                        <motion.div
                            key="panel"
                            initial={{ y: "-100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "-100%" }}
                            transition={{
                                type: "spring",
                                damping: 28,
                                stiffness: 320,
                            }}
                            className="absolute top-0 left-0 right-0 z-[90] bg-os-panel/95 backdrop-blur-xl border-b border-os-border shadow-2xl rounded-b-2xl px-4 pb-5"
                            style={{
                                paddingTop: "calc(env(safe-area-inset-top) + 1rem)",
                            }}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 flex items-center justify-center rounded-md bg-accent/15 border border-accent/40 overflow-hidden p-0.5">
                                        <Image
                                            src={logoSrc}
                                            alt="SRZA OS"
                                            width={20}
                                            height={20}
                                            className="object-contain w-full h-full"
                                        />
                                    </div>
                                    <span className="text-sm font-semibold text-os-text">
                                        SRZA <span className="text-accent">OS</span>
                                    </span>
                                </div>
                                <span className="text-[10px] text-os-muted tracking-wider">
                                    v5.0
                                </span>
                            </div>

                            <div className="grid grid-cols-4 gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setTheme(theme === "dark" ? "light" : "dark")
                                    }
                                    className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all active:scale-95 ${theme === "dark"
                                            ? "bg-accent/15 border-accent/40 text-accent"
                                            : "bg-accent-2/15 border-accent-2/40 text-accent-2"
                                        }`}
                                >
                                    {theme === "dark" ? (
                                        <Moon size={20} />
                                    ) : (
                                        <Sun size={20} />
                                    )}
                                    <span className="text-[10px] font-medium">
                                        {theme === "dark" ? "Dark" : "Light"}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuickOpen(false);
                                        openApp("settings" as AppId);
                                    }}
                                    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl border border-os-border bg-os-card hover:bg-accent/10 active:scale-95 transition-all text-os-text"
                                >
                                    <SettingsIcon size={20} />
                                    <span className="text-[10px] font-medium">
                                        Settings
                                    </span>
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}