// app/components/MobileShell.tsx
"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import type { PointerEvent as ReactPointerEvent } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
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

const LONG_PRESS_MS = 380;
const ORDER_KEY = "mobileAppOrder";
const DOCK_KEY = "mobileDockOrder";
const SHEET_MAX = 440;
const GRID_COLS = 4;
const MAX_DOCK = 4;

type DragPayload = {
    appId: AppId;
    from: "grid" | "dock";
    fromIndex: number;
    pointerId: number;
    x: number;
    y: number;
    originX: number;
    originY: number;
};

function defaultHomeOrder(): AppId[] {
    return APP_LIST.filter((a) => a.id !== "settings").map((a) => a.id as AppId);
}

function sanitizeOrder(ids: AppId[]): AppId[] {
    const allowed = new Set(
        APP_LIST.filter((a) => a.id !== "settings").map((a) => a.id)
    );
    const seen = new Set<string>();
    const out: AppId[] = [];
    for (const id of ids) {
        if (!allowed.has(id) || seen.has(id)) continue;
        seen.add(id);
        out.push(id);
    }
    for (const id of defaultHomeOrder()) {
        if (!seen.has(id)) out.push(id);
    }
    return out;
}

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
    const pinApp = useSettingsStore((s) => s.pinApp);
    const unpinApp = useSettingsStore((s) => s.unpinApp);
    const fontSize = useSettingsStore((s) => s.fontSize);
    const setFontSize = useSettingsStore((s) => s.setFontSize);

    const [time, setTime] = useState<string | null>(null);
    const [dateShort, setDateShort] = useState("");
    const [sheetOpen, setSheetOpen] = useState(false);
    const [editing, setEditing] = useState(false);
    const [order, setOrder] = useState<AppId[]>(defaultHomeOrder);
    const [dock, setDock] = useState<AppId[]>([]);
    const [drag, setDrag] = useState<DragPayload | null>(null);
    const [hoverSlot, setHoverSlot] = useState<{
        zone: "grid" | "dock";
        index: number;
    } | null>(null);
    const [dragTick, setDragTick] = useState(0);

    const gridRef = useRef<HTMLDivElement>(null);
    const dockRef = useRef<HTMLDivElement>(null);
    const longPressTimer = useRef<number | null>(null);
    const startPoint = useRef<{ x: number; y: number } | null>(null);
    const suppressOpen = useRef(false);
    const draftOrder = useRef<AppId[] | null>(null);
    const draftDock = useRef<AppId[] | null>(null);
    const committedOnDrop = useRef(false);

    const sheetY = useMotionValue(-SHEET_MAX);
    const backdropOpacity = useTransform(sheetY, [-SHEET_MAX, 0], [0, 1]);
    const statusClockOpacity = useTransform(sheetY, [-SHEET_MAX, -SHEET_MAX * 0.55, 0], [1, 0.35, 0]);
    const pullStartY = useRef<number | null>(null);
    const pullStartSheet = useRef(0);
    const pulling = useRef(false);

    // Live lists while dragging
    const displayOrder = drag && draftOrder.current ? draftOrder.current : order;
    const displayDock = drag && draftDock.current ? draftDock.current : dock;
    void dragTick;

    useEffect(() => {
        const tick = () => {
            const now = new Date();
            setTime(
                now.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                })
            );
            setDateShort(
                now.toLocaleDateString("en-US", {
                    weekday: "short",
                    day: "numeric",
                })
            );
        };
        tick();
        const id = setInterval(tick, 30000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const saved = loadJSON<AppId[]>(ORDER_KEY, []);
        if (Array.isArray(saved) && saved.length) setOrder(sanitizeOrder(saved));
    }, []);

    useEffect(() => {
        saveJSON(ORDER_KEY, order);
    }, [order]);

    useEffect(() => {
        const saved = loadJSON<AppId[]>(DOCK_KEY, []);
        if (Array.isArray(saved) && saved.length) {
            setDock(
                saved
                    .filter((id) => id !== "settings" && APPS[id])
                    .slice(0, MAX_DOCK)
            );
            return;
        }
        const fromPin = pinnedApps
            .filter((id) => id !== "settings" && APPS[id as AppId])
            .slice(0, MAX_DOCK) as AppId[];
        setDock(
            fromPin.length
                ? fromPin
                : defaultHomeOrder().slice(0, MAX_DOCK)
        );
    }, [pinnedApps]);

    useEffect(() => {
        saveJSON(DOCK_KEY, dock);
        // Keep settings pins loosely in sync for desktop taskbar
        for (const id of dock) {
            if (!pinnedApps.includes(id)) pinApp(id);
        }
    }, [dock]); // eslint-disable-line react-hooks/exhaustive-deps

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

    const homeApps = useMemo(
        () =>
            displayOrder
                .map((id) => APPS[id])
                .filter((a): a is NonNullable<typeof a> => !!a),
        [displayOrder]
    );

    const dockApps = useMemo(
        () =>
            displayDock
                .map((id) => APPS[id])
                .filter((a): a is NonNullable<typeof a> => !!a),
        [displayDock]
    );

    const activeWin = windows.find((w) => w.id === activeWindowId) ?? null;
    const activeApp = activeWin ? APPS[activeWin.id as AppId] : null;

    const openApp = (appId: AppId) => {
        if (editing || suppressOpen.current) return;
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
        setEditing(false);
    };

    const clearLongPress = () => {
        if (longPressTimer.current != null) {
            window.clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    const beginEdit = () => {
        setEditing(true);
        suppressOpen.current = true;
    };

    const endEdit = () => {
        setEditing(false);
        setDrag(null);
        setHoverSlot(null);
        draftOrder.current = null;
        draftDock.current = null;
    };

    const hitTest = (x: number, y: number): { zone: "grid" | "dock"; index: number } | null => {
        const dockEl = dockRef.current;
        if (dockEl) {
            const r = dockEl.getBoundingClientRect();
            if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
                const slots = dockEl.querySelectorAll<HTMLElement>("[data-dock-index]");
                if (!slots.length) return { zone: "dock", index: displayDock.length };
                let best = 0;
                let bestDist = Infinity;
                slots.forEach((el, i) => {
                    const b = el.getBoundingClientRect();
                    const cx = b.left + b.width / 2;
                    const d = Math.abs(x - cx);
                    if (d < bestDist) {
                        bestDist = d;
                        best = i;
                    }
                });
                // If past last slot center, append
                const last = slots[slots.length - 1]?.getBoundingClientRect();
                if (last && x > last.left + last.width * 0.65) {
                    return { zone: "dock", index: Math.min(displayDock.length, best + 1) };
                }
                return { zone: "dock", index: best };
            }
        }
        const grid = gridRef.current;
        if (!grid) return null;
        const r = grid.getBoundingClientRect();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
        const slots = grid.querySelectorAll<HTMLElement>("[data-grid-index]");
        let best = 0;
        let bestDist = Infinity;
        slots.forEach((el) => {
            const b = el.getBoundingClientRect();
            const cx = b.left + b.width / 2;
            const cy = b.top + b.height / 2;
            const d = Math.hypot(x - cx, y - cy);
            const idx = Number(el.dataset.gridIndex);
            if (d < bestDist) {
                bestDist = d;
                best = idx;
            }
        });
        return { zone: "grid", index: best };
    };

    const applyLiveLayout = (payload: DragPayload, slot: { zone: "grid" | "dock"; index: number } | null) => {
        let g = [...(draftOrder.current ?? order)];
        let d = [...(draftDock.current ?? dock)];
        // Remove from origin
        if (payload.from === "grid") {
            g = g.filter((id) => id !== payload.appId);
        } else {
            d = d.filter((id) => id !== payload.appId);
        }
        if (!slot) {
            draftOrder.current = g;
            draftDock.current = d;
            return;
        }
        if (slot.zone === "grid") {
            const i = Math.max(0, Math.min(slot.index, g.length));
            g.splice(i, 0, payload.appId);
        } else {
            const i = Math.max(0, Math.min(slot.index, d.length));
            if (d.length >= MAX_DOCK && !d.includes(payload.appId)) {
                // push overflow back to grid end
                const overflow = d[d.length - 1];
                d = d.slice(0, MAX_DOCK - 1);
                d.splice(i, 0, payload.appId);
                d = d.slice(0, MAX_DOCK);
                if (overflow && overflow !== payload.appId && !g.includes(overflow)) {
                    g.push(overflow);
                }
            } else {
                d.splice(i, 0, payload.appId);
                d = d.slice(0, MAX_DOCK);
            }
        }
        draftOrder.current = g;
        draftDock.current = d;
    };

    const onAppPointerDown =
        (appId: AppId, from: "grid" | "dock", fromIndex: number) =>
        (e: ReactPointerEvent<HTMLButtonElement>) => {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            if (activeWin) return;
            startPoint.current = { x: e.clientX, y: e.clientY };
            suppressOpen.current = false;
            clearLongPress();
            const pointerId = e.pointerId;
            const originX = e.clientX;
            const originY = e.clientY;
            longPressTimer.current = window.setTimeout(() => {
                beginEdit();
                committedOnDrop.current = false;
                draftOrder.current = [...order];
                draftDock.current = [...dock];
                setDrag({
                    appId,
                    from,
                    fromIndex,
                    pointerId,
                    x: originX,
                    y: originY,
                    originX,
                    originY,
                });
                try {
                    e.currentTarget.setPointerCapture(pointerId);
                } catch { /* */ }
            }, LONG_PRESS_MS);
        };

    const onAppPointerMove = (e: ReactPointerEvent) => {
        if (startPoint.current && !drag) {
            const dx = e.clientX - startPoint.current.x;
            const dy = e.clientY - startPoint.current.y;
            if (Math.hypot(dx, dy) > 12) clearLongPress();
        }
        if (!drag || e.pointerId !== drag.pointerId) return;
        const next = { ...drag, x: e.clientX, y: e.clientY };
        setDrag(next);
        const slot = hitTest(e.clientX, e.clientY);
        setHoverSlot(slot);
        applyLiveLayout(next, slot);
        setDragTick((n) => n + 1);
    };

    const onAppPointerUp = (e: ReactPointerEvent) => {
        clearLongPress();
        if (drag && e.pointerId === drag.pointerId) {
            const slot = hitTest(e.clientX, e.clientY);
            if (slot && draftOrder.current && draftDock.current) {
                setOrder(sanitizeOrder(draftOrder.current));
                setDock(draftDock.current.slice(0, MAX_DOCK));
                committedOnDrop.current = true;
            }
            // else snap back — leave order/dock unchanged
            draftOrder.current = null;
            draftDock.current = null;
            setDrag(null);
            setHoverSlot(null);
            suppressOpen.current = true;
            window.setTimeout(() => {
                suppressOpen.current = false;
            }, 220);
            return;
        }
        if (!editing && !suppressOpen.current) {
            const appId = (e.currentTarget as HTMLElement).dataset
                ?.appId as AppId | undefined;
            if (appId) openApp(appId);
        }
        startPoint.current = null;
    };

    // Empty home long-press → edit mode
    const onHomeBackgroundPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (activeWin || drag) return;
        if ((e.target as HTMLElement).closest("[data-app-id]")) return;
        clearLongPress();
        longPressTimer.current = window.setTimeout(() => beginEdit(), LONG_PRESS_MS);
    };
    const onHomeBackgroundPointerUp = () => clearLongPress();

    const onPullPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (editing) return;
        pulling.current = true;
        pullStartY.current = e.clientY;
        pullStartSheet.current = sheetOpen ? sheetY.get() : -SHEET_MAX;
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
        sheetY.set(Math.min(0, Math.max(-SHEET_MAX, pullStartSheet.current + dy)));
    };

    const onPullPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
        if (!pulling.current) return;
        pulling.current = false;
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch { /* */ }
        pullStartY.current = null;
        if (sheetY.get() > -SHEET_MAX * 0.72) openSheet();
        else closeSheet();
    };

    const gridSlots = Math.max(homeApps.length + (editing ? 1 : 0), GRID_COLS * 2);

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
                    0%, 100% { transform: rotate(-1.2deg) translateY(0); }
                    50% { transform: rotate(1.2deg) translateY(-0.5px); }
                }
                .srza-jiggle { animation: srza-jiggle 0.26s ease-in-out infinite; }
            `}</style>

            {/* Status bar */}
            <div
                onPointerDown={onPullPointerDown}
                onPointerMove={onPullPointerMove}
                onPointerUp={onPullPointerUp}
                onPointerCancel={onPullPointerUp}
                className="shrink-0 px-4 pt-1 pb-1 flex items-center justify-between text-os-text z-50 select-none touch-none"
            >
                <motion.div
                    style={{ opacity: statusClockOpacity }}
                    className="flex items-baseline gap-1.5 min-w-0"
                >
                    <span className="text-[15px] font-semibold tabular-nums tracking-tight">
                        {time ?? "--:--"}
                    </span>
                    <span className="text-[11px] text-os-muted truncate">{dateShort}</span>
                </motion.div>
                <div className="flex items-center gap-1.5 text-os-text/90">
                    <Signal size={14} strokeWidth={2.2} />
                    <Wifi size={14} strokeWidth={2.2} />
                    <BatteryFull size={16} strokeWidth={2.2} />
                </div>
            </div>

            <div className="flex-1 relative overflow-hidden">
                {activeWin && activeApp ? (
                    <div className="absolute inset-0 bg-os-window flex flex-col">
                        <div className="shrink-0 flex items-center gap-1 px-2 py-1.5 border-b border-os-border bg-os-panel/90 backdrop-blur-md">
                            <button
                                type="button"
                                onClick={goHome}
                                aria-label="Back"
                                className="w-10 h-10 flex items-center justify-center rounded-full text-os-text active:bg-accent/20"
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
                        <div className="flex-1 overflow-auto overscroll-contain p-3 leading-relaxed">
                            {activeWin.content}
                        </div>
                        <div className="shrink-0 pt-1 pb-3 flex justify-center">
                            <button
                                type="button"
                                onClick={goHome}
                                aria-label="Home"
                                className="w-28 h-1.5 rounded-full bg-os-text/35 active:bg-os-text/55"
                            />
                        </div>
                    </div>
                ) : (
                    <div
                        className="absolute inset-0 flex flex-col px-2 pt-1"
                        onPointerDown={onHomeBackgroundPointerDown}
                        onPointerUp={onHomeBackgroundPointerUp}
                        onPointerCancel={onHomeBackgroundPointerUp}
                    >
                        {editing && (
                            <div className="flex justify-end px-2 mb-1">
                                <button
                                    type="button"
                                    onClick={endEdit}
                                    className="text-xs font-semibold text-accent px-3 py-1 rounded-full bg-accent/10 border border-accent/30"
                                >
                                    Done
                                </button>
                            </div>
                        )}

                        <div
                            ref={gridRef}
                            className="flex-1 overflow-auto grid gap-x-1 gap-y-2 content-start pb-2"
                            style={{
                                gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
                            }}
                        >
                            {Array.from({ length: Math.max(gridSlots, homeApps.length) }).map(
                                (_, index) => {
                                    const app = homeApps[index];
                                    const isHover =
                                        hoverSlot?.zone === "grid" &&
                                        hoverSlot.index === index &&
                                        !!drag;
                                    const isGhost =
                                        drag && app && drag.appId === app.id;

                                    return (
                                        <div
                                            key={`slot-${index}-${app?.id ?? "empty"}`}
                                            data-grid-index={index}
                                            className={`relative flex justify-center items-start min-h-[88px] rounded-xl transition-colors ${
                                                editing
                                                    ? "border border-dashed border-os-border/70"
                                                    : "border border-transparent"
                                            } ${
                                                isHover
                                                    ? "border-accent/60 bg-accent/10"
                                                    : ""
                                            }`}
                                        >
                                            {app && !isGhost && (
                                                <IconButton
                                                    appId={app.id as AppId}
                                                    title={app.title}
                                                    Icon={app.Icon}
                                                    editing={editing}
                                                    jiggle={editing}
                                                    onPointerDown={onAppPointerDown(
                                                        app.id as AppId,
                                                        "grid",
                                                        index
                                                    )}
                                                    onPointerMove={onAppPointerMove}
                                                    onPointerUp={onAppPointerUp}
                                                />
                                            )}
                                        </div>
                                    );
                                }
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Dock — square icons, reorderable */}
            {!activeWin && (
                <div className="shrink-0 px-3 pb-2 z-40">
                    <div
                        ref={dockRef}
                        className={`flex items-center justify-around gap-1 p-2 rounded-2xl bg-os-panel/80 backdrop-blur-xl border border-os-border shadow-2xl min-h-[72px] ${
                            editing ? "ring-1 ring-accent/25" : ""
                        }`}
                    >
                        {Array.from({ length: MAX_DOCK }).map((_, index) => {
                            const app = dockApps[index];
                            const isHover =
                                hoverSlot?.zone === "dock" &&
                                hoverSlot.index === index &&
                                !!drag;
                            const isGhost =
                                drag && app && drag.appId === app.id;
                            return (
                                <div
                                    key={`dock-${index}`}
                                    data-dock-index={index}
                                    className={`flex-1 flex justify-center items-center min-h-[56px] rounded-xl transition-colors ${
                                        editing
                                            ? "border border-dashed border-os-border/60"
                                            : ""
                                    } ${isHover ? "border-accent/60 bg-accent/10" : ""}`}
                                >
                                    {app && !isGhost && (
                                        <IconButton
                                            appId={app.id as AppId}
                                            title={app.title}
                                            Icon={app.Icon}
                                            editing={editing}
                                            jiggle={editing}
                                            dock
                                            onPointerDown={onAppPointerDown(
                                                app.id as AppId,
                                                "dock",
                                                index
                                            )}
                                            onPointerMove={onAppPointerMove}
                                            onPointerUp={onAppPointerUp}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Floating drag ghost */}
            {drag && APPS[drag.appId] && (
                <div
                    className="fixed z-[120] pointer-events-none"
                    style={{
                        left: drag.x,
                        top: drag.y,
                        transform: "translate(-50%, -50%) scale(1.08)",
                    }}
                >
                    <div className="w-14 h-14 rounded-2xl bg-os-card border border-accent/50 shadow-xl flex items-center justify-center opacity-95">
                        {(() => {
                            const Icon = APPS[drag.appId].Icon;
                            return <Icon size={28} />;
                        })()}
                    </div>
                </div>
            )}

            {/* Control center */}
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
                        <div className="rounded-b-[28px] bg-os-panel/95 backdrop-blur-2xl border-b border-os-border shadow-2xl px-5 pt-2 pb-6">
                            <div className="flex justify-center mb-3">
                                <div className="w-10 h-1 rounded-full bg-os-muted/40" />
                            </div>

                            {/* Status icons stay at top corners conceptually — mirrored row */}
                            <div className="flex items-center justify-end gap-1.5 text-os-muted mb-3 px-1">
                                <Signal size={14} />
                                <Wifi size={14} />
                                <BatteryFull size={15} />
                            </div>

                            {/* Logo center + clock/date under */}
                            <div className="flex flex-col items-center mb-6">
                                <div className="w-14 h-14 rounded-full border border-accent/40 bg-accent/10 overflow-hidden p-2.5 flex items-center justify-center mb-3">
                                    <Image
                                        src={logoSrc}
                                        alt="SRZA OS"
                                        width={36}
                                        height={36}
                                        className="object-contain w-full h-full"
                                    />
                                </div>
                                <div className="text-sm font-semibold text-os-text mb-1">
                                    SRZA <span className="text-accent">OS</span>
                                </div>
                                <div className="text-3xl font-semibold tabular-nums tracking-tight text-os-text leading-none">
                                    {time ?? "--:--"}
                                </div>
                                <div className="text-xs text-os-muted mt-1">{dateShort}</div>
                            </div>

                            {/* Circular toggles — no labels */}
                            <div className="flex items-center justify-center gap-10 mb-6">
                                <button
                                    type="button"
                                    aria-label="Toggle theme"
                                    onClick={() =>
                                        setTheme(theme === "dark" ? "light" : "dark")
                                    }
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
                                </button>
                                <button
                                    type="button"
                                    aria-label="Settings"
                                    onClick={() => {
                                        closeSheet();
                                        openApp("settings");
                                    }}
                                    className="w-14 h-14 rounded-full flex items-center justify-center border border-os-border bg-os-card text-os-text active:bg-accent/15"
                                >
                                    <SettingsIcon size={22} />
                                </button>
                            </div>

                            <div className="rounded-2xl border border-os-border bg-os-card/70 px-4 py-3">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2 text-os-text">
                                        <Type size={15} className="text-accent" />
                                        <span className="text-xs font-medium">Text size</span>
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
                                    <span className="text-base text-os-muted font-medium">A</span>
                                </div>
                                <div className="flex justify-between mt-2">
                                    <button
                                        type="button"
                                        className="text-[11px] text-accent"
                                        onClick={() => setFontSize(DEFAULT_FONT_SIZE)}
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
                                                onPointerDown={(e) => e.stopPropagation()}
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
                        </div>
                    </motion.div>
                </>
            )}
        </div>
    );
}

function IconButton({
    appId,
    title,
    Icon,
    editing,
    jiggle,
    dock,
    onPointerDown,
    onPointerMove,
    onPointerUp,
}: {
    appId: AppId;
    title: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
    editing: boolean;
    jiggle: boolean;
    dock?: boolean;
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void;
}) {
    return (
        <button
            type="button"
            data-app-id={appId}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            aria-label={title}
            className={`flex flex-col items-center gap-1 touch-none select-none ${
                dock ? "w-14" : "w-full max-w-[76px]"
            } ${jiggle ? "srza-jiggle" : ""}`}
        >
            <div
                className={`bg-os-card border border-os-border flex items-center justify-center shadow-sm ${
                    dock
                        ? "w-12 h-12 rounded-xl"
                        : "w-[52px] h-[52px] rounded-[14px]"
                }`}
            >
                <Icon size={dock ? 24 : 26} />
            </div>
            {!dock && (
                <span className="text-[10px] text-os-text leading-tight text-center truncate w-full pointer-events-none">
                    {title}
                </span>
            )}
        </button>
    );
}
