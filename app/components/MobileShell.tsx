// app/components/MobileShell.tsx
"use client";

import {
    useEffect,
    useRef,
    useState,
    useCallback,
    useMemo,
    type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import { motion, useMotionValue, useTransform, animate, LayoutGroup } from "framer-motion";
import {
    ChevronLeft,
    Wifi,
    Signal,
    BatteryFull,
    Settings as SettingsIcon,
    Moon,
    Sun,
    Type,
    Phone,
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

const LONG_PRESS_MS = 360;
const LAYOUT_KEY = "mobileHomeLayout_v2";
const SHEET_MAX = 440;
const COLS = 4;
const ROWS = 5;
const MAX_DOCK = 4;
const ICON = 52;
const PHONE_ID = "__phone__" as const;
const PHONE_TEL = "tel:+989934347502";

type ItemId = AppId | typeof PHONE_ID;

type CellPos = { page: number; col: number; row: number };
type LayoutState = {
    /** item id → grid cell (null if on dock) */
    grid: Record<string, CellPos>;
    dock: ItemId[];
    pageCount: number;
};

function appIds(): AppId[] {
    return APP_LIST.filter((a) => a.id !== "settings").map((a) => a.id as AppId);
}

function defaultLayout(): LayoutState {
    const ids = appIds();
    const grid: Record<string, CellPos> = {};
    ids.forEach((id, i) => {
        grid[id] = {
            page: 0,
            col: i % COLS,
            row: Math.floor(i / COLS),
        };
    });
    return {
        grid,
        dock: [PHONE_ID, ...(ids.slice(0, 3) as ItemId[])],
        pageCount: 1,
    };
}

function loadLayout(): LayoutState {
    const raw = loadJSON<Partial<LayoutState> | null>(LAYOUT_KEY, null);
    if (!raw || !raw.grid) return defaultLayout();
    const base = defaultLayout();
    const grid = { ...base.grid, ...raw.grid };
    // ensure all apps present
    for (const id of appIds()) {
        if (!grid[id] && !(raw.dock || []).includes(id)) {
            grid[id] = base.grid[id];
        }
    }
    const dock = (raw.dock?.length ? raw.dock : base.dock).filter(
        (id, i, arr) => arr.indexOf(id) === i
    ).slice(0, MAX_DOCK) as ItemId[];
    // remove dock items from grid occupancy conceptually handled at render
    return {
        grid,
        dock,
        pageCount: Math.max(1, raw.pageCount ?? 1),
    };
}

function cellKey(page: number, col: number, row: number) {
    return `${page}:${col}:${row}`;
}

type DragState = {
    id: ItemId;
    pointerId: number;
    x: number;
    y: number;
    from: "grid" | "dock";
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
    const fontSize = useSettingsStore((s) => s.fontSize);
    const setFontSize = useSettingsStore((s) => s.setFontSize);

    const [time, setTime] = useState<string | null>(null);
    const [dateShort, setDateShort] = useState("");
    const [sheetOpen, setSheetOpen] = useState(false);
    const [editing, setEditing] = useState(false);
    const [layout, setLayout] = useState<LayoutState>(defaultLayout);
    const [page, setPage] = useState(0);
    const [drag, setDrag] = useState<DragState | null>(null);
    const [hover, setHover] = useState<{
        zone: "grid" | "dock";
        page?: number;
        col?: number;
        row?: number;
        dockIndex?: number;
    } | null>(null);

    const gridRef = useRef<HTMLDivElement>(null);
    const dockRef = useRef<HTMLDivElement>(null);
    const longPressTimer = useRef<number | null>(null);
    const suppressTap = useRef(false);
    const pageRef = useRef(page);
    pageRef.current = page;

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

    useEffect(() => {
        setLayout(loadLayout());
    }, []);

    useEffect(() => {
        saveJSON(LAYOUT_KEY, layout);
    }, [layout]);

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

    const activeWin = windows.find((w) => w.id === activeWindowId) ?? null;
    const activeApp = activeWin ? APPS[activeWin.id as AppId] : null;

    const openApp = (id: ItemId) => {
        if (editing || suppressTap.current || drag) return;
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
    };

    const clearLongPress = () => {
        if (longPressTimer.current != null) {
            window.clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    /** Occupancy map for current layout excluding dragged item */
    const occupancy = useMemo(() => {
        const map = new Map<string, ItemId>();
        for (const [id, pos] of Object.entries(layout.grid)) {
            if (layout.dock.includes(id as ItemId)) continue;
            if (drag?.id === id) continue;
            map.set(cellKey(pos.page, pos.col, pos.row), id as ItemId);
        }
        return map;
    }, [layout, drag]);

    const itemsOnPage = useMemo(() => {
        const list: { id: ItemId; col: number; row: number }[] = [];
        for (const [id, pos] of Object.entries(layout.grid)) {
            if (layout.dock.includes(id as ItemId)) continue;
            if (pos.page !== page) continue;
            if (drag?.id === id) continue;
            list.push({ id: id as ItemId, col: pos.col, row: pos.row });
        }
        return list;
    }, [layout, page, drag]);

    const hitTest = (x: number, y: number) => {
        const dockEl = dockRef.current;
        if (dockEl) {
            const r = dockEl.getBoundingClientRect();
            if (x >= r.left && x <= r.right && y >= r.top - 8 && y <= r.bottom) {
                const slots = dockEl.querySelectorAll<HTMLElement>("[data-dock-index]");
                let best = 0;
                let bestD = Infinity;
                slots.forEach((el) => {
                    const b = el.getBoundingClientRect();
                    const cx = b.left + b.width / 2;
                    const d = Math.abs(x - cx);
                    const idx = Number(el.dataset.dockIndex);
                    if (d < bestD) {
                        bestD = d;
                        best = idx;
                    }
                });
                return { zone: "dock" as const, dockIndex: best };
            }
        }
        const grid = gridRef.current;
        if (!grid) return null;
        const cells = grid.querySelectorAll<HTMLElement>("[data-cell]");
        let best: { page: number; col: number; row: number } | null = null;
        let bestD = Infinity;
        cells.forEach((el) => {
            const b = el.getBoundingClientRect();
            const cx = b.left + b.width / 2;
            const cy = b.top + b.height / 2;
            const d = Math.hypot(x - cx, y - cy);
            if (d < bestD) {
                bestD = d;
                best = {
                    page: Number(el.dataset.page),
                    col: Number(el.dataset.col),
                    row: Number(el.dataset.row),
                };
            }
        });
        if (!best || bestD > 72) return null;
        return { zone: "grid" as const, ...best };
    };

    const commitDrop = (id: ItemId, target: NonNullable<ReturnType<typeof hitTest>>) => {
        setLayout((prev) => {
            const next: LayoutState = {
                grid: { ...prev.grid },
                dock: [...prev.dock],
                pageCount: prev.pageCount,
            };
            // remove from dock
            next.dock = next.dock.filter((x) => x !== id);

            if (target.zone === "dock") {
                const idx = Math.max(0, Math.min(target.dockIndex ?? 0, MAX_DOCK - 1));
                // if dock full, kick last to first free grid cell
                const dockWithout = next.dock.filter((x) => x !== id);
                let kicked: ItemId | null = null;
                if (dockWithout.length >= MAX_DOCK) {
                    kicked = dockWithout[dockWithout.length - 1];
                    dockWithout.pop();
                }
                dockWithout.splice(idx, 0, id);
                next.dock = dockWithout.slice(0, MAX_DOCK);
                delete next.grid[id];
                if (kicked && kicked !== id) {
                    // place kicked on first free cell page 0
                    let placed = false;
                    for (let r = 0; r < ROWS && !placed; r++) {
                        for (let c = 0; c < COLS && !placed; c++) {
                            const key = cellKey(0, c, r);
                            const taken = Object.entries(next.grid).some(
                                ([oid, p]) =>
                                    oid !== kicked &&
                                    !next.dock.includes(oid as ItemId) &&
                                    p.page === 0 &&
                                    p.col === c &&
                                    p.row === r
                            );
                            if (!taken) {
                                next.grid[kicked] = { page: 0, col: c, row: r };
                                placed = true;
                            }
                        }
                    }
                }
                return next;
            }

            // grid drop
            const { page: p, col, row } = target;
            if (p == null || col == null || row == null) return prev;

            // find occupant
            const occupant = Object.entries(next.grid).find(
                ([oid, pos]) =>
                    oid !== id &&
                    !next.dock.includes(oid as ItemId) &&
                    pos.page === p &&
                    pos.col === col &&
                    pos.row === row
            );

            const from = next.grid[id];
            if (occupant) {
                // swap
                const [oid] = occupant;
                if (from && !prev.dock.includes(id)) {
                    next.grid[oid] = { ...from };
                } else {
                    // dragged from dock — push occupant to first free
                    let placed = false;
                    for (let r = 0; r < ROWS && !placed; r++) {
                        for (let c = 0; c < COLS && !placed; c++) {
                            if (c === col && r === row) continue;
                            const busy = Object.entries(next.grid).some(
                                ([x, pos]) =>
                                    x !== oid &&
                                    x !== id &&
                                    !next.dock.includes(x as ItemId) &&
                                    pos.page === p &&
                                    pos.col === c &&
                                    pos.row === r
                            );
                            if (!busy) {
                                next.grid[oid] = { page: p, col: c, row: r };
                                placed = true;
                            }
                        }
                    }
                }
            }

            next.grid[id] = { page: p, col, row };
            next.pageCount = Math.max(next.pageCount, p + 1);
            return next;
        });
    };

    const onItemPointerDown =
        (id: ItemId, from: "grid" | "dock") =>
        (e: ReactPointerEvent<HTMLButtonElement>) => {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            if (activeWin) return;
            clearLongPress();
            const pointerId = e.pointerId;
            const x = e.clientX;
            const y = e.clientY;
            longPressTimer.current = window.setTimeout(() => {
                setEditing(true);
                suppressTap.current = true;
                setDrag({ id, pointerId, x, y, from });
                try {
                    e.currentTarget.setPointerCapture(pointerId);
                } catch {
                    /* */
                }
            }, LONG_PRESS_MS);
        };

    const onItemPointerMove = (e: ReactPointerEvent) => {
        if (!drag || e.pointerId !== drag.pointerId) {
            // cancel long press if moved early
            if (longPressTimer.current != null) {
                clearLongPress();
            }
            return;
        }
        setDrag({ ...drag, x: e.clientX, y: e.clientY });
        setHover(hitTest(e.clientX, e.clientY));
    };

    const onItemPointerUp = (e: ReactPointerEvent) => {
        clearLongPress();
        if (drag && e.pointerId === drag.pointerId) {
            const target = hitTest(e.clientX, e.clientY);
            if (target) commitDrop(drag.id, target);
            setDrag(null);
            setHover(null);
            suppressTap.current = true;
            window.setTimeout(() => {
                suppressTap.current = false;
            }, 200);
            return;
        }
        if (!editing && !suppressTap.current) {
            const id = (e.currentTarget as HTMLElement).dataset.itemId as ItemId;
            if (id) openApp(id);
        }
    };

    const onBackgroundPointerUp = () => {
        clearLongPress();
        if (editing && !drag) setEditing(false);
    };

    // page swipe
    const swipeStart = useRef<number | null>(null);
    const onPagePointerDown = (e: ReactPointerEvent) => {
        if (drag || editing) return;
        if ((e.target as HTMLElement).closest("[data-item-id]")) return;
        swipeStart.current = e.clientX;
    };
    const onPagePointerUp = (e: ReactPointerEvent) => {
        if (swipeStart.current == null) {
            onBackgroundPointerUp();
            return;
        }
        const dx = e.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(dx) > 50) {
            setPage((p) => {
                if (dx < 0) return Math.min(layout.pageCount, p + 1);
                return Math.max(0, p - 1);
            });
            setLayout((L) => ({
                ...L,
                pageCount: Math.max(L.pageCount, page + 2),
            }));
        } else {
            onBackgroundPointerUp();
        }
    };

    // pull sheet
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
        } catch {
            /* */
        }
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
        } catch {
            /* */
        }
        pullStartY.current = null;
        if (sheetY.get() > -SHEET_MAX * 0.72) openSheet();
        else closeSheet();
    };

    const renderIcon = (id: ItemId) => {
        if (id === PHONE_ID) {
            return <Phone size={26} className="text-accent" />;
        }
        const AppIcon = APPS[id]?.Icon;
        return AppIcon ? <AppIcon size={26} /> : null;
    };

    const labelOf = (id: ItemId) => {
        if (id === PHONE_ID) return "Phone";
        return APPS[id]?.title ?? id;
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
                    0%, 100% { transform: rotate(-1deg); }
                    50% { transform: rotate(1deg); }
                }
                .srza-jiggle { animation: srza-jiggle 0.28s ease-in-out infinite; }
            `}</style>

            {/* Status */}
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
                                className="w-28 h-1.5 rounded-full bg-os-text/35"
                            />
                        </div>
                    </div>
                ) : (
                    <LayoutGroup>
                        <div
                            className="absolute inset-0 flex flex-col px-2 pt-1"
                            onPointerDown={onPagePointerDown}
                            onPointerUp={onPagePointerUp}
                        >
                            {editing && (
                                <div className="absolute top-1 right-3 z-20">
                                    <button
                                        type="button"
                                        onClick={() => setEditing(false)}
                                        className="text-xs font-semibold text-accent px-3 py-1 rounded-full bg-accent/10 border border-accent/30"
                                    >
                                        Done
                                    </button>
                                </div>
                            )}

                            {/* Grid pages */}
                            <div ref={gridRef} className="flex-1 relative min-h-0">
                                <div
                                    className="h-full grid"
                                    style={{
                                        gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                                        gridTemplateRows: `repeat(${ROWS}, 1fr)`,
                                        gap: 0,
                                    }}
                                >
                                    {Array.from({ length: ROWS * COLS }).map((_, i) => {
                                        const col = i % COLS;
                                        const row = Math.floor(i / COLS);
                                        const isHover =
                                            hover?.zone === "grid" &&
                                            hover.page === page &&
                                            hover.col === col &&
                                            hover.row === row;
                                        const onLeft = col === 0;
                                        const onRight = col === COLS - 1;
                                        const onTop = row === 0;
                                        const onBottom = row === ROWS - 1;
                                        // corner dots: skip outer edges
                                        const dots = [
                                            { show: !onLeft && !onTop, style: { top: 4, left: 4 } },
                                            { show: !onRight && !onTop, style: { top: 4, right: 4 } },
                                            { show: !onLeft && !onBottom, style: { bottom: 4, left: 4 } },
                                            { show: !onRight && !onBottom, style: { bottom: 4, right: 4 } },
                                        ];

                                        const item = itemsOnPage.find(
                                            (it) => it.col === col && it.row === row
                                        );

                                        return (
                                            <div
                                                key={`${page}-${col}-${row}`}
                                                data-cell
                                                data-page={page}
                                                data-col={col}
                                                data-row={row}
                                                className={`relative flex items-center justify-center ${
                                                    isHover ? "bg-accent/8" : ""
                                                }`}
                                            >
                                                {dots.map(
                                                    (d, di) =>
                                                        d.show && (
                                                            <span
                                                                key={di}
                                                                className="absolute w-1 h-1 rounded-[1px] bg-os-muted/45 pointer-events-none"
                                                                style={d.style}
                                                            />
                                                        )
                                                )}
                                                {item && (
                                                    <motion.div
                                                        layout
                                                        layoutId={`icon-${item.id}`}
                                                        transition={{
                                                            type: "spring",
                                                            stiffness: 420,
                                                            damping: 32,
                                                        }}
                                                        className="flex items-center justify-center"
                                                    >
                                                        <ItemButton
                                                            id={item.id}
                                                            label={labelOf(item.id)}
                                                            editing={editing}
                                                            showLabel
                                                            onPointerDown={onItemPointerDown(
                                                                item.id,
                                                                "grid"
                                                            )}
                                                            onPointerMove={onItemPointerMove}
                                                            onPointerUp={onItemPointerUp}
                                                        >
                                                            {renderIcon(item.id)}
                                                        </ItemButton>
                                                    </motion.div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Page dots */}
                            <div className="flex justify-center gap-1.5 py-1.5">
                                {Array.from({ length: Math.max(1, layout.pageCount) }).map(
                                    (_, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            aria-label={`Page ${i + 1}`}
                                            onClick={() => setPage(i)}
                                            className={`h-1.5 rounded-full transition-all ${
                                                i === page
                                                    ? "w-3.5 bg-accent"
                                                    : "w-1.5 bg-os-muted/50"
                                            }`}
                                        />
                                    )
                                )}
                            </div>
                        </div>
                    </LayoutGroup>
                )}
            </div>

            {/* Dock */}
            {!activeWin && (
                <div className="shrink-0 px-3 pb-2 z-40">
                    <div
                        ref={dockRef}
                        className="flex items-center justify-around gap-1 p-2 rounded-2xl bg-os-panel/80 backdrop-blur-xl border border-os-border shadow-2xl"
                        style={{ minHeight: ICON + 16 }}
                    >
                        {Array.from({ length: MAX_DOCK }).map((_, index) => {
                            const id = layout.dock[index];
                            const isHover =
                                hover?.zone === "dock" && hover.dockIndex === index;
                            return (
                                <div
                                    key={`dock-${index}`}
                                    data-dock-index={index}
                                    className={`flex-1 flex justify-center items-center rounded-xl ${
                                        isHover ? "bg-accent/10" : ""
                                    }`}
                                    style={{ minHeight: ICON }}
                                >
                                    {id && drag?.id !== id && (
                                        <motion.div
                                            layout
                                            layoutId={`icon-${id}`}
                                            transition={{
                                                type: "spring",
                                                stiffness: 420,
                                                damping: 32,
                                            }}
                                        >
                                            <ItemButton
                                                id={id}
                                                label={labelOf(id)}
                                                editing={editing}
                                                showLabel={false}
                                                onPointerDown={onItemPointerDown(id, "dock")}
                                                onPointerMove={onItemPointerMove}
                                                onPointerUp={onItemPointerUp}
                                            >
                                                {renderIcon(id)}
                                            </ItemButton>
                                        </motion.div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Drag ghost */}
            {drag && (
                <div
                    className="fixed z-[120] pointer-events-none"
                    style={{
                        left: drag.x,
                        top: drag.y,
                        transform: "translate(-50%, -50%) scale(1.06)",
                        width: ICON,
                        height: ICON,
                    }}
                >
                    <div
                        className="w-full h-full rounded-[14px] bg-os-card border border-accent/45 shadow-xl flex items-center justify-center"
                        style={{ width: ICON, height: ICON }}
                    >
                        {renderIcon(drag.id)}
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
                            <div className="flex items-center justify-end gap-1.5 text-os-muted mb-3 px-1">
                                <Signal size={14} />
                                <Wifi size={14} />
                                <BatteryFull size={15} />
                            </div>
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
                            <div className="flex items-center justify-center gap-10 mb-6">
                                <button
                                    type="button"
                                    aria-label="Toggle theme"
                                    onClick={() =>
                                        setTheme(theme === "dark" ? "light" : "dark")
                                    }
                                    className={`w-14 h-14 rounded-full flex items-center justify-center border ${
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
                                    className="w-14 h-14 rounded-full flex items-center justify-center border border-os-border bg-os-card text-os-text"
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
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </div>
    );
}

function ItemButton({
    id,
    label,
    editing,
    showLabel,
    children,
    onPointerDown,
    onPointerMove,
    onPointerUp,
}: {
    id: ItemId;
    label: string;
    editing: boolean;
    showLabel: boolean;
    children: React.ReactNode;
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerMove: (e: ReactPointerEvent) => void;
    onPointerUp: (e: ReactPointerEvent) => void;
}) {
    return (
        <button
            type="button"
            data-item-id={id}
            aria-label={label}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className={`flex flex-col items-center gap-1 touch-none select-none ${
                editing ? "srza-jiggle" : ""
            }`}
            style={{ width: showLabel ? ICON + 8 : ICON }}
        >
            <div
                className="rounded-[14px] bg-os-card border border-os-border flex items-center justify-center shadow-sm"
                style={{ width: ICON, height: ICON }}
            >
                {children}
            </div>
            {showLabel && (
                <span
                    className="text-[10px] text-os-text leading-tight text-center truncate pointer-events-none"
                    style={{ width: ICON + 8 }}
                >
                    {label}
                </span>
            )}
        </button>
    );
}
