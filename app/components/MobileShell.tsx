// app/components/MobileShell.tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform, animate } from "framer-motion";
import {
    ChevronLeft,
    Wifi,
    Signal,
    BatteryFull,
    Settings as SettingsIcon,
    Moon,
    Sun,
    Type,
} from "lucide-react";
import { useWindowStore } from "@/app/store/useWindowStore";
import {
    useSettingsStore,
    MIN_FONT_SIZE,
    MAX_FONT_SIZE,
    DEFAULT_FONT_SIZE,
} from "@/app/store/useSettingsStore";
import { APP_LIST, APPS, appToWindowState, type AppId } from "@/app/lib/apps";
import { loadJSON, saveJSON } from "@/app/lib/storage";

const LONG_PRESS_MS = 450;
const ORDER_KEY = "mobileAppOrder";
const SHEET_MAX = 420; // px panel height budget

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
    const fontSize = useSettingsStore((s) => s.fontSize);
    const setFontSize = useSettingsStore((s) => s.setFontSize);

    const [time, setTime] = useState<string | null>(null);
    const [dateLabel, setDateLabel] = useState<string>("");
    const [sheetOpen, setSheetOpen] = useState(false);
    const [jiggle, setJiggle] = useState(false);
    const [order, setOrder] = useState<AppId[]>(() =>
        APP_LIST.filter((a) => a.id !== "settings").map((a) => a.id as AppId)
    );
    const [drag, setDrag] = useState<DragState | null>(null);

    const gridRef = useRef<HTMLDivElement>(null);
    const longPressTimer = useRef<number | null>(null);
    const startPoint = useRef<{ x: number; y: number } | null>(null);
    const movedTooFar = useRef(false);

    // Pull-down: motion value follows finger
    const sheetY = useMotionValue(-SHEET_MAX);
    const backdropOpacity = useTransform(sheetY, [-SHEET_MAX, 0], [0, 1]);
    const pullStartY = useRef<number | null>(null);
    const pullStartSheet = useRef(0);
    const pulling = useRef(false);

    useEffect(() => {
        const update = () => {
            const now = new Date();
            setTime(
                now.toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                })
            );
            setDateLabel(
                now.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                })
            );
        };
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
        const missing = APP_LIST.filter((a) => a.id !== "settings")
            .map((a) => a.id as AppId)
            .filter((id) => !valid.includes(id));
        setOrder([...valid, ...missing]);
    }, []);

    useEffect(() => {
        saveJSON(ORDER_KEY, order);
    }, [order]);

    const openSheet = useCallback(() => {
        setSheetOpen(true);
        animate(sheetY, 0, { type: "spring", damping: 28, stiffness: 320 });
    }, [sheetY]);

    const closeSheet = useCallback(() => {
        animate(sheetY, -SHEET_MAX, {
            type: "spring",
            damping: 30,
            stiffness: 340,
        }).then(() => setSheetOpen(false));
    }, [sheetY]);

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
        if (activeWindowId) closeWindow(activeWindowId);
        setJiggle(false);
    };

    // --- App icon long-press / reorder (preserved) ---
    const clearLongPress = () => {
        if (longPressTimer.current != null) {
            window.clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    const onIconPointerDown = (appId: AppId, index: number) =>
        (e: ReactPointerEvent<HTMLButtonElement>) => {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            startPoint.current = { x: e.clientX, y: e.clientY };
            movedTooFar.current = false;
            clearLongPress();
            longPressTimer.current = window.setTimeout(() => {
                setJiggle(true);
                try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                } catch { /* */ }
                setDrag({
                    appId,
                    fromIndex: index,
                    targetIndex: index,
                    startX: e.clientX,
                    startY: e.clientY,
                    currentX: e.clientX,
                    currentY: e.clientY,
                    pointerId: e.pointerId,
                });
            }, LONG_PRESS_MS);
        };

    const onIconPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
        if (startPoint.current) {
            const dx = e.clientX - startPoint.current.x;
            const dy = e.clientY - startPoint.current.y;
            if (Math.hypot(dx, dy) > 10) {
                movedTooFar.current = true;
                clearLongPress();
            }
        }
        if (!drag) return;
        setDrag((d) =>
            d
                ? {
                      ...d,
                      currentX: e.clientX,
                      currentY: e.clientY,
                  }
                : d
        );
        const grid = gridRef.current;
        if (!grid) return;
        const cells = Array.from(
            grid.querySelectorAll<HTMLElement>("[data-grid-index]")
        );
        let nearest = drag.fromIndex;
        let best = Infinity;
        for (const cell of cells) {
            const r = cell.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
            if (dist < best) {
                best = dist;
                nearest = Number(cell.dataset.gridIndex);
            }
        }
        if (nearest !== drag.targetIndex) {
            setDrag((d) => (d ? { ...d, targetIndex: nearest } : d));
        }
    };

    const onIconPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
        clearLongPress();
        if (drag) {
            const { fromIndex, targetIndex, appId } = drag;
            setDrag(null);
            if (fromIndex !== targetIndex) {
                setOrder((prev) => {
                    const next = [...prev];
                    const i = next.indexOf(appId);
                    if (i < 0) return prev;
                    next.splice(i, 1);
                    next.splice(targetIndex, 0, appId);
                    return next;
                });
            }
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

    // --- Status bar pull-down (finger follows) ---
    const onPullPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        pulling.current = true;
        pullStartY.current = e.clientY;
        pullStartSheet.current = sheetOpen ? 0 : sheetY.get();
        if (!sheetOpen) {
            setSheetOpen(true);
            sheetY.set(-SHEET_MAX);
        }
        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch { /* */ }
    };

    const onPullPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
        if (!pulling.current || pullStartY.current == null) return;
        const dy = e.clientY - pullStartY.current;
        const next = Math.min(0, Math.max(-SHEET_MAX, pullStartSheet.current + dy));
        sheetY.set(next);
    };

    const onPullPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
        if (!pulling.current) return;
        pulling.current = false;
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch { /* */ }
        pullStartY.current = null;
        const y = sheetY.get();
        // Snap open if dragged past ~28% of sheet
        if (y > -SHEET_MAX * 0.72) openSheet();
        else closeSheet();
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

            {/* Status bar — larger clock, pull zone */}
            <div
                onPointerDown={onPullPointerDown}
                onPointerMove={onPullPointerMove}
                onPointerUp={onPullPointerUp}
                onPointerCancel={onPullPointerUp}
                className="shrink-0 px-4 pt-1 pb-1.5 flex items-center justify-between text-os-text z-50 select-none touch-none"
            >
                <div className="flex flex-col leading-none">
                    <span className="text-[17px] font-semibold tabular-nums tracking-tight">
                        {time ?? "--:--"}
                    </span>
                    <span className="text-[10px] text-os-muted mt-0.5">{dateLabel}</span>
                </div>
                <div className="flex items-center gap-1.5 text-os-text/90">
                    <Signal size={14} strokeWidth={2.2} />
                    <Wifi size={14} strokeWidth={2.2} />
                    <BatteryFull size={16} strokeWidth={2.2} />
                </div>
            </div>

            {/* Home / App content */}
            <div className="flex-1 relative overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                    {activeWin && activeApp ? (
                        <motion.div
                            key={`app-${activeWin.id}`}
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                            className="absolute inset-0 bg-os-window flex flex-col"
                        >
                            <div className="shrink-0 flex items-center gap-1 px-2 py-1.5 border-b border-os-border bg-os-panel/90 backdrop-blur-md">
                                <button
                                    type="button"
                                    onClick={goHome}
                                    aria-label="Back"
                                    className="w-10 h-10 flex items-center justify-center rounded-full text-os-text active:bg-accent/20 transition-colors"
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
                            <div className="flex-1 overflow-auto overscroll-contain p-3 sm:p-4 text-[15px] leading-relaxed">
                                {activeWin.content}
                            </div>
                            <div className="shrink-0 pt-1 pb-3 flex justify-center safe-bottom">
                                <button
                                    type="button"
                                    onClick={goHome}
                                    aria-label="Home"
                                    className="w-28 h-1.5 rounded-full bg-os-text/35 active:bg-os-text/55 transition-colors"
                                />
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="home"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 flex flex-col px-3 pt-2"
                        >
                            {/* Brand strip under status */}
                            <div className="flex items-center gap-2.5 px-1 mb-3">
                                <div className="w-9 h-9 rounded-full border border-accent/35 bg-accent/10 overflow-hidden p-1.5 flex items-center justify-center">
                                    <Image
                                        src={logoSrc}
                                        alt="SRZA"
                                        width={28}
                                        height={28}
                                        className="object-contain w-full h-full"
                                    />
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-os-text leading-tight">
                                        SRZA <span className="text-accent">OS</span>
                                    </div>
                                    <div className="text-[11px] text-os-muted">
                                        Home screen
                                    </div>
                                </div>
                            </div>

                            <div
                                ref={gridRef}
                                className="flex-1 overflow-auto grid grid-cols-4 gap-x-2 gap-y-4 content-start pb-4"
                            >
                                {homeApps.map((app, index) => {
                                    const isDragging =
                                        drag?.appId === app.id;
                                    return (
                                        <div
                                            key={app.id}
                                            data-grid-index={index}
                                            className="flex justify-center"
                                        >
                                            <button
                                                type="button"
                                                data-app-id={app.id}
                                                onPointerDown={onIconPointerDown(
                                                    app.id as AppId,
                                                    index
                                                )}
                                                onPointerMove={onIconPointerMove}
                                                onPointerUp={onIconPointerUp}
                                                onPointerCancel={onIconPointerUp}
                                                className={`flex flex-col items-center gap-1.5 w-[72px] touch-none select-none ${
                                                    jiggle && !isDragging
                                                        ? "srza-jiggle"
                                                        : ""
                                                } ${
                                                    isDragging
                                                        ? "opacity-40"
                                                        : ""
                                                }`}
                                            >
                                                <div className="w-[58px] h-[58px] rounded-[16px] bg-os-card border border-os-border flex items-center justify-center shadow-sm">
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

            {/* Dock */}
            {!activeWin && dockApps.length > 0 && (
                <div className="shrink-0 px-4 pb-2 z-40">
                    <div className="flex items-center justify-around gap-2 p-2.5 rounded-[22px] bg-os-panel/75 backdrop-blur-xl border border-os-border shadow-2xl">
                        {dockApps.map((app) => (
                            <button
                                key={app.id}
                                type="button"
                                onClick={() => openApp(app.id as AppId)}
                                aria-label={app.title}
                                className="w-14 h-14 rounded-full bg-os-card border border-os-border flex items-center justify-center active:scale-95 transition-transform"
                            >
                                <app.Icon size={26} />
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Control center — tracks finger via sheetY */}
            {sheetOpen && (
                <>
                    <motion.div
                        className="absolute inset-0 z-[80] bg-black/45 backdrop-blur-[2px]"
                        style={{ opacity: backdropOpacity }}
                        onClick={closeSheet}
                    />
                    <motion.div
                        className="absolute top-0 left-0 right-0 z-[90] touch-none"
                        style={{
                            y: sheetY,
                            paddingTop: "env(safe-area-inset-top)",
                        }}
                        onPointerDown={onPullPointerDown}
                        onPointerMove={onPullPointerMove}
                        onPointerUp={onPullPointerUp}
                        onPointerCancel={onPullPointerUp}
                    >
                        <div className="mx-0 rounded-b-[28px] bg-os-panel/95 backdrop-blur-2xl border-b border-os-border shadow-2xl px-5 pt-3 pb-6">
                            {/* Grabber */}
                            <div className="flex justify-center mb-3">
                                <div className="w-10 h-1 rounded-full bg-os-muted/40" />
                            </div>

                            {/* Big clock + identity */}
                            <div className="flex items-start justify-between gap-3 mb-5">
                                <div>
                                    <div className="text-4xl font-semibold tabular-nums tracking-tight text-os-text leading-none">
                                        {time ?? "--:--"}
                                    </div>
                                    <div className="text-xs text-os-muted mt-1.5">
                                        {dateLabel}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-11 h-11 rounded-full border border-accent/40 bg-accent/10 overflow-hidden p-2 flex items-center justify-center">
                                        <Image
                                            src={logoSrc}
                                            alt="SRZA OS"
                                            width={28}
                                            height={28}
                                            className="object-contain w-full h-full"
                                        />
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-semibold text-os-text">
                                            SRZA{" "}
                                            <span className="text-accent">OS</span>
                                        </div>
                                        <div className="text-[10px] text-os-muted">
                                            v5.0
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Circular toggles only: Theme + Settings */}
                            <div className="flex items-center justify-center gap-8 mb-6">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setTheme(
                                            theme === "dark" ? "light" : "dark"
                                        )
                                    }
                                    className="flex flex-col items-center gap-2"
                                >
                                    <span
                                        className={`w-14 h-14 rounded-full flex items-center justify-center border transition-colors ${
                                            theme === "dark"
                                                ? "bg-accent text-os-bg border-accent"
                                                : "bg-os-card border-os-border text-os-text"
                                        }`}
                                    >
                                        {theme === "dark" ? (
                                            <Moon size={22} />
                                        ) : (
                                            <Sun size={22} />
                                        )}
                                    </span>
                                    <span className="text-[11px] text-os-muted">
                                        {theme === "dark" ? "Dark" : "Light"}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        closeSheet();
                                        openApp("settings");
                                    }}
                                    className="flex flex-col items-center gap-2"
                                >
                                    <span className="w-14 h-14 rounded-full flex items-center justify-center border border-os-border bg-os-card text-os-text active:bg-accent/15">
                                        <SettingsIcon size={22} />
                                    </span>
                                    <span className="text-[11px] text-os-muted">
                                        Settings
                                    </span>
                                </button>
                            </div>

                            {/* Text size — phone style */}
                            <div className="rounded-2xl border border-os-border bg-os-card/70 px-4 py-3">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2 text-os-text">
                                        <Type size={15} className="text-accent" />
                                        <span className="text-xs font-medium">
                                            Text size
                                        </span>
                                    </div>
                                    <span className="text-[11px] font-mono text-os-muted">
                                        {fontSize}px
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[11px] text-os-muted">A</span>
                                    <input
                                        type="range"
                                        min={MIN_FONT_SIZE}
                                        max={MAX_FONT_SIZE}
                                        step={1}
                                        value={fontSize}
                                        onChange={(e) =>
                                            setFontSize(Number(e.target.value))
                                        }
                                        className="flex-1 accent-[var(--accent)]"
                                        onPointerDown={(e) => e.stopPropagation()}
                                    />
                                    <span className="text-base text-os-muted font-medium">
                                        A
                                    </span>
                                </div>
                                <div className="flex justify-between mt-2">
                                    <button
                                        type="button"
                                        className="text-[11px] text-accent"
                                        onClick={() =>
                                            setFontSize(DEFAULT_FONT_SIZE)
                                        }
                                        onPointerDown={(e) => e.stopPropagation()}
                                    >
                                        Reset
                                    </button>
                                    <div className="flex gap-1">
                                        {[14, 16, 18, 20].map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => setFontSize(s)}
                                                onPointerDown={(e) =>
                                                    e.stopPropagation()
                                                }
                                                className={`px-2 py-0.5 rounded-full text-[10px] border ${
                                                    fontSize === s
                                                        ? "border-accent bg-accent/15 text-accent"
                                                        : "border-os-border text-os-muted"
                                                }`}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Signal row decorative */}
                            <div className="mt-4 flex items-center justify-center gap-3 text-os-muted">
                                <Signal size={14} />
                                <Wifi size={14} />
                                <BatteryFull size={15} />
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </div>
    );
}
