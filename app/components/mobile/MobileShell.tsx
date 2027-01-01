// app/components/MobileShell.tsx
"use client";

import {
    useEffect,
    useRef,
    useState,
    useCallback,
    useMemo,
    useLayoutEffect,
    type PointerEvent as ReactPointerEvent,
} from "react";
import {
    AnimatePresence,
    motion,
    useMotionValue,
    useTransform,
    animate,
} from "framer-motion";
import {
    ChevronLeft,
    Wifi,
    Signal,
    BatteryFull,
    Phone,
} from "lucide-react";
import { useWindowStore } from "@/app/store/useWindowStore";
import { useSettingsStore } from "@/app/store/useSettingsStore";
import { APPS, appToWindowState, type AppId } from "@/app/lib/apps";
import { saveJSON } from "@/app/lib/storage";
import { MobileDock } from "./MobileDock";
import { MobileIcon } from "../icons/MobileIcon";
import { MobileQuickPanel } from "./MobileQuickPanel";
import { MobilePowerDialog } from "../PowerDialog";
import {
    LONG_PRESS_MS,
    SHEET_MAX,
    CELL_W,
    CELL_H,
    GRID_GAP_X,
    GRID_GAP_Y,
    ICON,
    MAX_DOCK,
    LAYOUT_KEY,
    LAYOUT_TRANSITION,
    PHONE_ID,
    PHONE_TEL,
    STABLE_ORDER,
    type ItemId,
    type LayoutState,
    type DragState,
    type HitTarget,
    type Centers,
    getResponsiveGrid,
    defaultLayout,
    loadLayout,
    reflowLayout,
    cloneLayout,
    computeMovedLayout,
    hitTest,
    sameTarget,
    cellHeightOf,
    gridCenterOf,
    dockCenterOf,
    rectOf,
    rectEqual,
} from "./mobileUtils";

export function MobileShell() {
    const windows = useWindowStore((s) => s.windows);
    const activeWindowId = useWindowStore((s) => s.activeWindowId);
    const openWindow = useWindowStore((s) => s.openWindow);
    const closeWindow = useWindowStore((s) => s.closeWindow);
    const focusWindow = useWindowStore((s) => s.focusWindow);

    const theme = useSettingsStore((s) => s.theme);
    const logoSrc = theme === "light" ? "/logo-light.png" : "/logo-dark.png";
    const setTheme = useSettingsStore((s) => s.setTheme);
    const fontSize = useSettingsStore((s) => s.fontSize);
    const setFontSize = useSettingsStore((s) => s.setFontSize);

    const [dims, setDims] = useState({ cols: 4, rows: 5 });
    const [time, setTime] = useState<string | null>(null);
    const [dateShort, setDateShort] = useState("");
    const [sheetOpen, setSheetOpen] = useState(false);
    const [powerOpen, setPowerOpen] = useState(false);
    const [editing, setEditing] = useState(false);
    const [layout, setLayout] = useState<LayoutState>(() =>
        defaultLayout(4, 5)
    );
    const [layoutHydrated, setLayoutHydrated] = useState(false);
    const [dragLayout, setDragLayout] = useState<LayoutState | null>(null);
    const [page, setPage] = useState(0);
    const [drag, setDrag] = useState<DragState | null>(null);
    const [hover, setHover] = useState<HitTarget | null>(null);
    const [centers, setCenters] = useState<Centers>({
        gridRect: null,
        dockZoneRect: null,
    });

    const gridRef = useRef<HTMLDivElement>(null);
    const dockZoneRef = useRef<HTMLDivElement>(null);
    const longPressTimer = useRef<number | null>(null);
    const suppressTap = useRef(false);
    const pressRef = useRef<{
        id: ItemId;
        from: "grid" | "dock";
        pointerId: number;
        startX: number;
        startY: number;
    } | null>(null);

    const dragRef = useRef<DragState | null>(null);
    const dragLayoutRef = useRef<LayoutState | null>(null);
    const layoutRef = useRef(layout);
    const centersRef = useRef(centers);
    const editingRef = useRef(editing);
    const pageRef = useRef(page);
    const sheetOpenRef = useRef(sheetOpen);
    const hoverRef = useRef<HitTarget | null>(null);

    const sheetY = useMotionValue(-SHEET_MAX);
    const backdropOpacity = useTransform(sheetY, [-SHEET_MAX, 0], [0, 1]);
    const statusClockOpacity = useTransform(
        sheetY,
        [-SHEET_MAX, -SHEET_MAX * 0.55, 0],
        [1, 0.35, 0]
    );
    const pullStartY = useRef<number | null>(null);
    const pullStartSheet = useRef(0);
    const pulling = useRef(false);
    const bgPressRef = useRef<{ x: number; y: number } | null>(null);

    layoutRef.current = layout;
    centersRef.current = centers;
    editingRef.current = editing;
    pageRef.current = page;
    sheetOpenRef.current = sheetOpen;
    dragRef.current = drag;
    dragLayoutRef.current = dragLayout;
    hoverRef.current = hover;

    const L = dragLayout ?? layout;

    useEffect(() => {
        const nextDims = getResponsiveGrid(
            window.innerWidth,
            window.innerHeight
        );
        setDims(nextDims);
        const loaded = loadLayout(nextDims.cols, nextDims.rows);
        setLayout(loaded);
        layoutRef.current = loaded;
        setLayoutHydrated(true);
    }, []);

    useEffect(() => {
        const onResize = () => {
            const next = getResponsiveGrid(
                window.innerWidth,
                window.innerHeight
            );
            setDims((prev) =>
                prev.cols === next.cols && prev.rows === next.rows
                    ? prev
                    : next
            );
        };
        window.addEventListener("resize", onResize);
        window.addEventListener("orientationchange", onResize);
        window.visualViewport?.addEventListener("resize", onResize);
        return () => {
            window.removeEventListener("resize", onResize);
            window.removeEventListener("orientationchange", onResize);
            window.visualViewport?.removeEventListener("resize", onResize);
        };
    }, []);

    useEffect(() => {
        if (!layoutHydrated) return;
        setLayout((prev) => {
            const next = reflowLayout(prev, dims.cols, dims.rows);
            layoutRef.current = next;
            return next;
        });
    }, [dims.cols, dims.rows, layoutHydrated]);

    useEffect(() => {
        if (!layoutHydrated) return;
        saveJSON(LAYOUT_KEY, layout);
    }, [layout, layoutHydrated]);

    useEffect(() => {
        if (page >= layout.pageCount) {
            setPage(Math.max(0, layout.pageCount - 1));
        }
    }, [layout.pageCount, page]);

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

    const activeWin = windows.find((w) => w.id === activeWindowId) ?? null;
    const activeApp = activeWin ? APPS[activeWin.id as AppId] : null;

    const measure = useCallback(() => {
        const gridEl = gridRef.current;
        const zoneEl = dockZoneRef.current;
        const gridRect = gridEl ? rectOf(gridEl.getBoundingClientRect()) : null;
        const dockZoneRect = zoneEl
            ? rectOf(zoneEl.getBoundingClientRect())
            : null;

        setCenters((prev) => {
            if (
                rectEqual(prev.gridRect, gridRect) &&
                rectEqual(prev.dockZoneRect, dockZoneRect)
            ) {
                return prev;
            }
            return { gridRect, dockZoneRect };
        });
    }, []);

    useLayoutEffect(() => {
        if (activeWin) {
            setCenters({ gridRect: null, dockZoneRect: null });
            return;
        }
        measure();
        const ro = new ResizeObserver(() => measure());
        if (gridRef.current) ro.observe(gridRef.current);
        if (dockZoneRef.current) ro.observe(dockZoneRef.current);
        window.addEventListener("resize", measure);
        window.addEventListener("orientationchange", measure);
        window.visualViewport?.addEventListener("resize", measure);
        return () => {
            ro.disconnect();
            window.removeEventListener("resize", measure);
            window.removeEventListener("orientationchange", measure);
            window.visualViewport?.removeEventListener("resize", measure);
        };
    }, [activeWin, measure, fontSize, dims.cols, dims.rows]);

    const clearLongPress = useCallback(() => {
        if (longPressTimer.current != null) {
            window.clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    }, []);

    const getItemCenter = (
        id: ItemId,
        from: "grid" | "dock",
        l: LayoutState,
        c: Centers,
        currentPage: number,
        rows: number
    ): { x: number; y: number } | null => {
        if (from === "dock") {
            const idx = l.dock.indexOf(id);
            if (idx >= 0 && c.dockZoneRect) {
                return dockCenterOf(c.dockZoneRect, idx, l.dock.length);
            }
        } else {
            const pos = l.grid[id];
            if (pos && pos.page === currentPage && c.gridRect) {
                return gridCenterOf(c.gridRect, pos.col, pos.row, rows);
            }
        }
        return null;
    };

    const startDrag = useCallback(
        (
            id: ItemId,
            from: "grid" | "dock",
            fingerX: number,
            fingerY: number,
            pointerId: number
        ) => {
            clearLongPress();
            pressRef.current = null;

            setEditing(true);
            editingRef.current = true;
            suppressTap.current = true;

            const base = cloneLayout(layoutRef.current);
            dragLayoutRef.current = base;
            setDragLayout(base);

            const center = getItemCenter(
                id,
                from,
                base,
                centersRef.current,
                pageRef.current,
                dims.rows
            );
            const offsetX = center ? center.x - fingerX : 0;
            const offsetY = center ? center.y - fingerY : 0;

            const nextDrag: DragState = {
                id,
                from,
                pointerId,
                fingerX,
                fingerY,
                offsetX,
                offsetY,
                x: fingerX + offsetX,
                y: fingerY + offsetY,
            };

            dragRef.current = nextDrag;
            setDrag(nextDrag);

            if (
                typeof navigator !== "undefined" &&
                "vibrate" in navigator
            ) {
                try {
                    navigator.vibrate(8);
                } catch {
                    // ignore
                }
            }
        },
        [clearLongPress, dims.rows]
    );

    const applyTarget = useCallback(
        (id: ItemId, target: HitTarget | null) => {
            if (!target) return;
            const cur = dragLayoutRef.current;
            if (!cur) return;

            if (target.zone === "dock") {
                if (cur.dock.indexOf(id) === target.dockIndex) return;
            } else {
                const pos = cur.grid[id];
                if (
                    pos &&
                    pos.page === target.page &&
                    pos.col === target.col &&
                    pos.row === target.row
                ) {
                    return;
                }
            }

            const next = computeMovedLayout(
                cur,
                id,
                target,
                dims.cols,
                dims.rows
            );
            dragLayoutRef.current = next;
            setDragLayout(next);
        },
        [dims.cols, dims.rows]
    );

    const commitDrag = useCallback(() => {
        const finalLayout = dragLayoutRef.current;
        if (finalLayout) {
            layoutRef.current = finalLayout;
            setLayout(finalLayout);
        }
        dragLayoutRef.current = null;
        setDragLayout(null);
        dragRef.current = null;
        setDrag(null);
        hoverRef.current = null;
        setHover(null);
        suppressTap.current = true;
        window.setTimeout(() => {
            suppressTap.current = false;
        }, 180);
    }, []);

    const cancelDrag = useCallback(() => {
        dragLayoutRef.current = null;
        setDragLayout(null);
        dragRef.current = null;
        setDrag(null);
        hoverRef.current = null;
        setHover(null);
    }, []);

    const openApp = (id: ItemId) => {
        if (editingRef.current || suppressTap.current || dragRef.current)
            return;
        if (id === PHONE_ID) {
            window.location.href = PHONE_TEL;
            return;
        }
        const app = APPS[id];
        if (!app) return;

        for (const w of windows) {
            if (w.id !== id) closeWindow(w.id);
        }
        const existing = windows.find((w) => w.id === id);
        if (existing) focusWindow(id);
        else openWindow(appToWindowState(app));
    };

    const goHome = () => {
        if (activeWindowId) closeWindow(activeWindowId);
        setEditing(false);
        editingRef.current = false;
    };

    const onItemPointerDown =
        (id: ItemId, from: "grid" | "dock") =>
            (e: ReactPointerEvent<HTMLButtonElement>) => {
                if (e.pointerType === "mouse" && e.button !== 0) return;
                if (activeWin || sheetOpenRef.current) return;
                e.stopPropagation();
                e.preventDefault();

                try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                    // ignore
                }

                if (editingRef.current) {
                    startDrag(id, from, e.clientX, e.clientY, e.pointerId);
                    return;
                }

                clearLongPress();
                pressRef.current = {
                    id,
                    from,
                    pointerId: e.pointerId,
                    startX: e.clientX,
                    startY: e.clientY,
                };
                longPressTimer.current = window.setTimeout(() => {
                    const p = pressRef.current;
                    if (!p || p.id !== id) return;
                    startDrag(id, from, p.startX, p.startY, p.pointerId);
                }, LONG_PRESS_MS);
            };

    const onItemPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
        const d = dragRef.current;
        if (d && e.pointerId === d.pointerId) {
            e.preventDefault();
            const fingerX = e.clientX;
            const fingerY = e.clientY;
            const nextDrag: DragState = {
                ...d,
                fingerX,
                fingerY,
                x: fingerX + d.offsetX,
                y: fingerY + d.offsetY,
            };
            dragRef.current = nextDrag;
            setDrag(nextDrag);

            const liveLayout = dragLayoutRef.current ?? layoutRef.current;
            const fromDock =
                d.from === "dock" || liveLayout.dock.includes(d.id);
            const target = hitTest(
                fingerX,
                fingerY,
                centersRef.current,
                pageRef.current,
                {
                    dockCount: liveLayout.dock.length,
                    fromDock,
                    cols: dims.cols,
                    rows: dims.rows,
                }
            );

            if (!sameTarget(hoverRef.current, target)) {
                hoverRef.current = target;
                setHover(target);
                if (target) applyTarget(d.id, target);
            }
            return;
        }

        const press = pressRef.current;
        if (press && e.pointerId === press.pointerId) {
            const dist = Math.hypot(
                e.clientX - press.startX,
                e.clientY - press.startY
            );
            if (dist > 8) {
                clearLongPress();
                pressRef.current = null;
            }
        }
    };

    const onItemPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
        clearLongPress();
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }

        const d = dragRef.current;
        if (d && e.pointerId === d.pointerId) {
            commitDrag();
            return;
        }

        const press = pressRef.current;
        if (press && e.pointerId === press.pointerId) {
            pressRef.current = null;
            const dist = Math.hypot(
                e.clientX - press.startX,
                e.clientY - press.startY
            );
            if (dist <= 8 && !editingRef.current && !suppressTap.current) {
                openApp(press.id);
            }
        }
    };

    const onItemPointerCancel = (e: ReactPointerEvent<HTMLButtonElement>) => {
        clearLongPress();
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }
        const d = dragRef.current;
        if (d && e.pointerId === d.pointerId) {
            cancelDrag();
            return;
        }
        pressRef.current = null;
    };

    const onRootPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (activeWin || sheetOpenRef.current || dragRef.current) return;
        const t = e.target as HTMLElement;
        if (
            t.closest("[data-status-bar]") ||
            t.closest("[data-sheet]") ||
            t.closest("[data-power-dialog]") ||
            t.closest("[data-dock]") ||
            t.closest("button, input, a")
        ) {
            return;
        }
        bgPressRef.current = { x: e.clientX, y: e.clientY };
    };

    const onRootPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (!bgPressRef.current) return;
        const start = bgPressRef.current;
        bgPressRef.current = null;
        if (activeWin || sheetOpenRef.current || dragRef.current) return;

        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;

        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) {
                const next = pageRef.current + 1;
                if (next >= layoutRef.current.pageCount) {
                    const nextLayout = {
                        ...layoutRef.current,
                        pageCount: next + 1,
                    };
                    layoutRef.current = nextLayout;
                    setLayout(nextLayout);
                }
                setPage(next);
                pageRef.current = next;
            } else {
                const prev = Math.max(0, pageRef.current - 1);
                setPage(prev);
                pageRef.current = prev;
            }
        } else if (editingRef.current) {
            setEditing(false);
            editingRef.current = false;
        }
    };

    const openSheet = useCallback(() => {
        setSheetOpen(true);
        sheetOpenRef.current = true;
        animate(sheetY, 0, { type: "spring", damping: 28, stiffness: 320 });
    }, [sheetY]);

    const closeSheet = useCallback(() => {
        animate(sheetY, -SHEET_MAX, {
            type: "spring",
            damping: 30,
            stiffness: 340,
        }).then(() => {
            setSheetOpen(false);
            sheetOpenRef.current = false;
        });
    }, [sheetY]);

    const onPullPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (editingRef.current || dragRef.current) return;
        const t = e.target as HTMLElement;
        if (t.closest("button, input, a")) return;

        pulling.current = true;
        pullStartY.current = e.clientY;
        pullStartSheet.current = sheetOpenRef.current
            ? sheetY.get()
            : -SHEET_MAX;

        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
            // ignore
        }
    };

    const onPullPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
        if (!pulling.current || pullStartY.current == null) return;
        const dy = e.clientY - pullStartY.current;
        const nextY = Math.min(
            0,
            Math.max(-SHEET_MAX, pullStartSheet.current + dy)
        );
        if (!sheetOpenRef.current && nextY > -SHEET_MAX + 2) {
            setSheetOpen(true);
            sheetOpenRef.current = true;
        }
        sheetY.set(nextY);
    };

    const onPullPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
        if (!pulling.current) return;
        pulling.current = false;
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }
        pullStartY.current = null;

        if (!sheetOpenRef.current) {
            sheetY.set(-SHEET_MAX);
            return;
        }

        if (sheetY.get() > -SHEET_MAX * 0.72) openSheet();
        else closeSheet();
    };

    const renderIcon = (id: ItemId) => {
        if (id === PHONE_ID)
            return <Phone size={27} className="text-accent" />;
        const AppIcon = APPS[id]?.Icon;
        return AppIcon ? <AppIcon size={27} /> : null;
    };

    const labelOf = (id: ItemId) =>
        id === PHONE_ID ? "Phone" : APPS[id]?.title ?? id;

    const visibleItems = useMemo(() => {
        const result: {
            id: ItemId;
            zone: "grid" | "dock";
            col?: number;
            row?: number;
            dockIndex?: number;
        }[] = [];

        for (const [id, pos] of Object.entries(L.grid)) {
            if (L.dock.includes(id as ItemId)) continue;
            if (pos.page !== page) continue;
            if (pos.col >= dims.cols || pos.row >= dims.rows) continue;
            result.push({
                id: id as ItemId,
                zone: "grid",
                col: pos.col,
                row: pos.row,
            });
        }

        L.dock.forEach((id, dockIndex) => {
            result.push({ id, zone: "dock", dockIndex });
        });

        result.sort(
            (a, b) =>
                (STABLE_ORDER.get(a.id) ?? 999) -
                (STABLE_ORDER.get(b.id) ?? 999)
        );

        return result;
    }, [L, page, dims.cols, dims.rows]);

    const ready = !!centers.gridRect && !!centers.dockZoneRect;

    const hoverDockIdx =
        drag && hover?.zone === "dock" ? hover.dockIndex : -1;
    const dockVisualCount = Math.max(
        L.dock.length,
        hoverDockIdx >= 0 ? Math.min(MAX_DOCK, hoverDockIdx + 1) : 0,
        drag && hover?.zone === "dock" && L.dock.length === 0 ? 1 : 0
    );

    const openPowerFromSheet = () => {
        sheetY.set(-SHEET_MAX);
        setSheetOpen(false);
        sheetOpenRef.current = false;
        setPowerOpen(true);
    };

    const gridWidth =
        dims.cols * CELL_W + (dims.cols - 1) * GRID_GAP_X;

    const dotCellH = centers.gridRect
        ? cellHeightOf(centers.gridRect, dims.rows)
        : CELL_H;

    return (
        <div
            className="srza-mobile-root relative w-full h-[100dvh] overflow-hidden bg-os-bg flex flex-col"
            style={{
                paddingTop: "env(safe-area-inset-top)",
                paddingBottom: "env(safe-area-inset-bottom)",
                WebkitTouchCallout: "none",
                WebkitUserSelect: "none",
                userSelect: "none",
                touchAction: "manipulation",
            }}
            onPointerDown={onRootPointerDown}
            onPointerUp={onRootPointerUp}
            onContextMenu={(e) => e.preventDefault()}
        >
            <style>{`
                @keyframes srza-jiggle {
                    0%, 100% { transform: rotate(-1.1deg); }
                    50% { transform: rotate(1.1deg); }
                }
                .srza-jiggle { animation: srza-jiggle 0.26s ease-in-out infinite; }
            `}</style>

            <div
                data-status-bar
                onPointerDown={onPullPointerDown}
                onPointerMove={onPullPointerMove}
                onPointerUp={onPullPointerUp}
                onPointerCancel={onPullPointerUp}
                className="shrink-0 px-4 pt-1.5 pb-1.5 flex items-center justify-between text-os-text z-50 select-none touch-none"
            >
                <motion.div
                    style={{ opacity: sheetOpen ? statusClockOpacity : 1 }}
                    className="flex items-center gap-2 min-w-0"
                >
                    <span className="text-[15px] font-semibold tabular-nums tracking-tight leading-none text-os-text">
                        {time ?? "--:--"}
                    </span>
                    {dateShort && (
                        <span className="text-[11px] text-os-muted truncate leading-none pt-0.5">
                            {dateShort}
                        </span>
                    )}
                </motion.div>
                <div className="flex items-center gap-2 text-os-text/90 shrink-0">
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
                                className="w-28 h-1.5 rounded-full bg-os-text/35"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="absolute inset-0 flex flex-col px-3 pt-1">
                        {editing && (
                            <div className="absolute top-1 right-3 z-[76]">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditing(false);
                                        editingRef.current = false;
                                    }}
                                    className="text-xs font-semibold text-accent px-3 py-1 rounded-full bg-accent/10 border border-accent/30"
                                >
                                    Done
                                </button>
                            </div>
                        )}

                        <div className="flex-1 min-h-0 relative flex items-center justify-center">
                            <div
                                ref={gridRef}
                                className="relative h-full max-h-[460px]"
                                style={{ width: gridWidth }}
                            >
                                <div
                                    className="relative z-10 grid w-full h-full"
                                    style={{
                                        gridTemplateColumns: `repeat(${dims.cols}, ${CELL_W}px)`,
                                        gridTemplateRows: `repeat(${dims.rows}, minmax(0, 1fr))`,
                                        columnGap: GRID_GAP_X,
                                        rowGap: GRID_GAP_Y,
                                    }}
                                >
                                    {Array.from({
                                        length: dims.rows * dims.cols,
                                    }).map((_, i) => {
                                        const col = i % dims.cols;
                                        const row = Math.floor(i / dims.cols);
                                        const isHover =
                                            hover?.zone === "grid" &&
                                            hover.page === page &&
                                            hover.col === col &&
                                            hover.row === row &&
                                            !!drag;

                                        return (
                                            <div
                                                key={`${dims.cols}-${dims.rows}-${i}`}
                                                data-cell
                                                data-cell-index={i}
                                                data-page={page}
                                                data-col={col}
                                                data-row={row}
                                                className="relative flex justify-center items-start"
                                                style={{
                                                    width: CELL_W,
                                                    height: "100%",
                                                }}
                                            >
                                                {isHover && (
                                                    <div
                                                        className="absolute rounded-[21px] border pointer-events-none"
                                                        style={{
                                                            width: ICON + 10,
                                                            height: ICON + 10,
                                                            top: -5,
                                                            left: "50%",
                                                            transform:
                                                                "translateX(-50%)",
                                                            borderColor:
                                                                "color-mix(in srgb, var(--os-text) 32%, transparent)",
                                                        }}
                                                    />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {editing && (
                                    <div
                                        className="absolute inset-0 pointer-events-none z-20"
                                        aria-hidden
                                    >
                                        {Array.from({
                                            length: dims.rows - 1,
                                        }).map((_, rIdx) => {
                                            const rowLine = rIdx + 1;
                                            const top =
                                                rowLine *
                                                (dotCellH + GRID_GAP_Y) -
                                                GRID_GAP_Y / 2;
                                            return Array.from({
                                                length: dims.cols - 1,
                                            }).map((_, cIdx) => {
                                                const colLine = cIdx + 1;
                                                const left =
                                                    colLine *
                                                    (CELL_W +
                                                        GRID_GAP_X) -
                                                    GRID_GAP_X / 2;
                                                return (
                                                    <span
                                                        key={`${colLine}-${rowLine}`}
                                                        className="absolute w-[3px] h-[3px] rounded-[0.5px]"
                                                        style={{
                                                            left,
                                                            top,
                                                            transform:
                                                                "translate(-50%, -50%)",
                                                            backgroundColor:
                                                                "color-mix(in srgb, var(--os-text) 22%, transparent)",
                                                        }}
                                                    />
                                                );
                                            });
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-center gap-1.5 py-2">
                            {Array.from({
                                length: Math.max(1, L.pageCount),
                            }).map((_, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    aria-label={`Page ${i + 1}`}
                                    onClick={() => {
                                        setPage(i);
                                        pageRef.current = i;
                                    }}
                                    className={`h-1.5 rounded-full transition-all ${i === page
                                            ? "w-5 bg-os-text/90"
                                            : "w-1.5 bg-os-text/35"
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {!activeWin && (
                <MobileDock
                    zoneRef={dockZoneRef}
                    visualCount={dockVisualCount}
                    hoverIndex={hoverDockIdx}
                    isDragging={!!drag}
                />
            )}

            {!activeWin && ready && (
                <div className="fixed inset-0 z-[75] pointer-events-none">
                    {visibleItems.map((item) => {
                        const isDragged = drag?.id === item.id;
                        let cx = 0;
                        let cy = 0;

                        if (isDragged && drag) {
                            cx = drag.x;
                            cy = drag.y;
                        } else if (item.zone === "dock") {
                            const dz = centers.dockZoneRect;
                            if (dz) {
                                const p = dockCenterOf(
                                    dz,
                                    item.dockIndex!,
                                    L.dock.length
                                );
                                cx = p.x;
                                cy = p.y;
                            }
                        } else {
                            const gr = centers.gridRect;
                            if (gr) {
                                const p = gridCenterOf(
                                    gr,
                                    item.col!,
                                    item.row!,
                                    dims.rows
                                );
                                cx = p.x;
                                cy = p.y;
                            }
                        }

                        const showLabel =
                            item.zone === "grid" || isDragged;

                        return (
                            <div
                                key={item.id}
                                className="absolute left-0 top-0"
                                style={{
                                    transform: `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`,
                                    transition: isDragged
                                        ? "none"
                                        : LAYOUT_TRANSITION,
                                    zIndex: isDragged ? 2 : 1,
                                    willChange: "transform",
                                    pointerEvents: "none",
                                }}
                            >
                                <MobileIcon
                                    id={item.id}
                                    label={labelOf(item.id)}
                                    editing={editing}
                                    dragging={isDragged}
                                    showLabel={showLabel}
                                    onPointerDown={onItemPointerDown(
                                        item.id,
                                        item.zone
                                    )}
                                    onPointerMove={onItemPointerMove}
                                    onPointerUp={onItemPointerUp}
                                    onPointerCancel={onItemPointerCancel}
                                >
                                    {renderIcon(item.id)}
                                </MobileIcon>
                            </div>
                        );
                    })}
                </div>
            )}

            <MobileQuickPanel
                open={sheetOpen}
                onClose={closeSheet}
                sheetY={sheetY}
                backdropOpacity={backdropOpacity}
                onPullPointerDown={onPullPointerDown}
                onPullPointerMove={onPullPointerMove}
                onPullPointerUp={onPullPointerUp}
                logoSrc={logoSrc}
                time={time}
                dateShort={dateShort}
                theme={theme}
                onToggleTheme={() =>
                    setTheme(theme === "dark" ? "light" : "dark")
                }
                onOpenSettings={() => {
                    closeSheet();
                    openApp("settings" as AppId);
                }}
                onPower={openPowerFromSheet}
                fontSize={fontSize}
                setFontSize={setFontSize}
            />

            <AnimatePresence>
                {powerOpen && (
                    <MobilePowerDialog
                        onCancel={() => setPowerOpen(false)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}