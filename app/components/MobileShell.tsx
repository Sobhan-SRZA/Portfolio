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
import Image from "next/image";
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
    Phone,
    Bluetooth,
    Volume2,
    Plane,
    MapPin,
    BatteryCharging,
} from "lucide-react";
import { useWindowStore } from "@/app/store/useWindowStore";
import {
    useSettingsStore,
    MIN_FONT_SIZE,
    MAX_FONT_SIZE,
} from "@/app/store/useSettingsStore";
import { APP_LIST, APPS, appToWindowState, type AppId } from "@/app/lib/apps";
import { loadJSON, saveJSON } from "@/app/lib/storage";

const LONG_PRESS_MS = 350;
const LAYOUT_KEY = "mobileHomeLayout_v5";
const SHEET_MAX = 440;
const COLS = 4;
const ROWS = 5;
const MAX_DOCK = 4;
const ICON = 56;
const ICON_RADIUS = 17;
const PHONE_ID = "__phone__" as const;
const PHONE_TEL = "tel:+989934347502";

/** Same easing as Desktop.tsx */
const LAYOUT_TRANSITION = "transform 100ms cubic-bezier(0.3, 0.9, 0.4, 1)";

type ItemId = AppId | typeof PHONE_ID;
type CellPos = { page: number; col: number; row: number };
type LayoutState = {
    grid: Record<string, CellPos>;
    dock: ItemId[];
    pageCount: number;
};

type DragState = {
    id: ItemId;
    from: "grid" | "dock";
    pointerId: number;
    fingerX: number;
    fingerY: number;
    offsetX: number;
    offsetY: number;
    x: number;
    y: number;
};

type HitTarget =
    | { zone: "grid"; page: number; col: number; row: number }
    | { zone: "dock"; dockIndex: number };

type Rect = {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
};

type Centers = {
    cells: ({ x: number; y: number } | null)[];
    dock: ({ x: number; y: number } | null)[];
    gridRect: Rect | null;
    dockRect: Rect | null;
};

const STABLE_ORDER = new Map<string, number>();
STABLE_ORDER.set(PHONE_ID, -1);
APP_LIST.forEach((a, i) => STABLE_ORDER.set(a.id, i));

function appIds(): AppId[] {
    return APP_LIST.filter((a) => a.id !== "settings").map(
        (a) => a.id as AppId
    );
}

function cloneLayout(l: LayoutState): LayoutState {
    return {
        grid: Object.fromEntries(
            Object.entries(l.grid).map(([k, v]) => [k, { ...v }])
        ),
        dock: [...l.dock],
        pageCount: l.pageCount,
    };
}

function defaultLayout(): LayoutState {
    const ids = appIds();
    const dockApps = ids.slice(0, Math.min(MAX_DOCK - 1, ids.length));
    const dock: ItemId[] = [PHONE_ID, ...(dockApps as ItemId[])];
    const dockSet = new Set<string>(dock);
    const remaining = ids.filter((id) => !dockSet.has(id));
    const grid: Record<string, CellPos> = {};

    remaining.forEach((id, i) => {
        grid[id] = {
            page: Math.floor(i / (COLS * ROWS)),
            col: i % COLS,
            row: Math.floor((i % (COLS * ROWS)) / COLS),
        };
    });

    return {
        grid,
        dock,
        pageCount: Math.max(1, Math.ceil(remaining.length / (COLS * ROWS))),
    };
}

function loadLayout(): LayoutState {
    const raw = loadJSON<Partial<LayoutState> | null>(LAYOUT_KEY, null);
    if (!raw || !raw.grid) return defaultLayout();

    const base = defaultLayout();
    const validIds = new Set<string>(appIds());
    const grid: Record<string, CellPos> = {};

    for (const [id, pos] of Object.entries(raw.grid)) {
        if (!validIds.has(id)) continue;
        if (
            pos &&
            typeof pos.col === "number" &&
            typeof pos.row === "number" &&
            typeof pos.page === "number"
        ) {
            grid[id] = {
                page: pos.page,
                col: Math.max(0, Math.min(COLS - 1, pos.col)),
                row: Math.max(0, Math.min(ROWS - 1, pos.row)),
            };
        }
    }

    let dock: ItemId[] = Array.isArray(raw.dock)
        ? raw.dock.filter(
              (id): id is ItemId =>
                  id === PHONE_ID || validIds.has(id as string)
          )
        : base.dock;

    dock = Array.from(new Set(dock)).slice(0, MAX_DOCK);

    const dockSet = new Set<string>(dock);
    for (const id of dockSet) delete grid[id as string];

    const missing = appIds().filter(
        (id) => !dockSet.has(id) && !grid[id]
    );

    let pageCount = Math.max(1, raw.pageCount ?? 1);

    for (const id of missing) {
        let placed = false;
        for (let p = 0; p < 6 && !placed; p++) {
            for (let r = 0; r < ROWS && !placed; r++) {
                for (let c = 0; c < COLS && !placed; c++) {
                    const busy = Object.entries(grid).some(
                        ([oid, pos]) =>
                            oid !== id &&
                            pos.page === p &&
                            pos.col === c &&
                            pos.row === r
                    );
                    if (!busy) {
                        grid[id] = { page: p, col: c, row: r };
                        pageCount = Math.max(pageCount, p + 1);
                        placed = true;
                    }
                }
            }
        }
    }

    for (const pos of Object.values(grid)) {
        pageCount = Math.max(pageCount, pos.page + 1);
    }

    return { grid, dock, pageCount };
}

function placeFree(state: LayoutState, id: ItemId, pagePref: number) {
    for (let p = pagePref; p < pagePref + 4; p++) {
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const busy = Object.entries(state.grid).some(
                    ([oid, pos]) =>
                        oid !== id &&
                        !state.dock.includes(oid as ItemId) &&
                        pos.page === p &&
                        pos.col === c &&
                        pos.row === r
                );
                if (!busy) {
                    state.grid[id] = { page: p, col: c, row: r };
                    state.pageCount = Math.max(state.pageCount, p + 1);
                    return;
                }
            }
        }
    }
    state.grid[id] = { page: pagePref, col: 0, row: 0 };
}

function computeMovedLayout(
    state: LayoutState,
    id: ItemId,
    target: HitTarget
): LayoutState {
    const next = cloneLayout(state);
    const fromDockIdx = next.dock.indexOf(id);
    const fromGridPos = next.grid[id];

    if (target.zone === "dock") {
        if (fromDockIdx === target.dockIndex) return state;
    } else {
        if (
            fromGridPos &&
            fromGridPos.page === target.page &&
            fromGridPos.col === target.col &&
            fromGridPos.row === target.row
        ) {
            return state;
        }
    }

    if (fromDockIdx !== -1) next.dock.splice(fromDockIdx, 1);
    if (fromGridPos) delete next.grid[id];

    if (target.zone === "dock") {
        const idx = Math.max(0, Math.min(target.dockIndex, MAX_DOCK - 1));
        let kicked: ItemId | null = null;

        if (next.dock.length >= MAX_DOCK) {
            kicked = next.dock.pop()!;
        }

        next.dock.splice(Math.min(idx, next.dock.length), 0, id);
        next.dock = next.dock.slice(0, MAX_DOCK);

        if (kicked && kicked !== id) {
            if (fromGridPos) {
                next.grid[kicked] = { ...fromGridPos };
            } else {
                placeFree(next, kicked, 0);
            }
        }
        return next;
    }

    const { page: p, col, row } = target;
    let occupant: string | null = null;

    for (const [oid, pos] of Object.entries(next.grid)) {
        if (oid === id) continue;
        if (pos.page === p && pos.col === col && pos.row === row) {
            occupant = oid;
            break;
        }
    }

    if (occupant) {
        delete next.grid[occupant];

        if (fromDockIdx !== -1) {
            const insertAt = Math.min(fromDockIdx, next.dock.length);
            next.dock.splice(insertAt, 0, occupant as ItemId);
            next.dock = next.dock.slice(0, MAX_DOCK);
        } else if (fromGridPos) {
            next.grid[occupant] = { ...fromGridPos };
        } else {
            placeFree(next, occupant as ItemId, p);
        }
    }

    next.grid[id] = { page: p, col, row };
    next.pageCount = Math.max(next.pageCount, p + 1);
    return next;
}

function hitTest(
    x: number,
    y: number,
    c: Centers,
    page: number
): HitTarget | null {
    if (c.dockRect && c.dock.some(Boolean)) {
        const dr = c.dockRect;
        if (
            x >= dr.left - 16 &&
            x <= dr.right + 16 &&
            y >= dr.top - 28 &&
            y <= dr.bottom + 40
        ) {
            let best = 0;
            let bestD = Infinity;
            c.dock.forEach((pt, i) => {
                if (!pt) return;
                const d = Math.abs(x - pt.x);
                if (d < bestD) {
                    bestD = d;
                    best = i;
                }
            });
            return { zone: "dock", dockIndex: best };
        }
    }

    const gr = c.gridRect;
    if (gr) {
        const padX = 24;
        const padY = 24;
        if (
            x >= gr.left - padX &&
            x <= gr.right + padX &&
            y >= gr.top - padY &&
            y <= gr.bottom + padY
        ) {
            const cellW = gr.width / COLS;
            const cellH = gr.height / ROWS;
            const col = Math.max(
                0,
                Math.min(COLS - 1, Math.floor((x - gr.left) / cellW))
            );
            const row = Math.max(
                0,
                Math.min(ROWS - 1, Math.floor((y - gr.top) / cellH))
            );
            return { zone: "grid", page, col, row };
        }
    }

    return null;
}

function sameTarget(a: HitTarget | null, b: HitTarget | null): boolean {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    if (a.zone !== b.zone) return false;
    if (a.zone === "dock" && b.zone === "dock")
        return a.dockIndex === b.dockIndex;
    if (a.zone === "grid" && b.zone === "grid")
        return a.page === b.page && a.col === b.col && a.row === b.row;
    return false;
}

const QUICK_TILES_DECOR = [
    { id: "wifi", label: "Wi-Fi", Icon: Wifi },
    { id: "bluetooth", label: "Bluetooth", Icon: Bluetooth },
    { id: "sound", label: "Sound", Icon: Volume2 },
    { id: "airplane", label: "Airplane", Icon: Plane },
    { id: "location", label: "Location", Icon: MapPin },
    { id: "battery", label: "Battery", Icon: BatteryCharging },
] as const;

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
    const [dragLayout, setDragLayout] = useState<LayoutState | null>(null);
    const [page, setPage] = useState(0);
    const [drag, setDrag] = useState<DragState | null>(null);
    const [hover, setHover] = useState<HitTarget | null>(null);
    const [centers, setCenters] = useState<Centers>({
        cells: Array(COLS * ROWS).fill(null),
        dock: Array(MAX_DOCK).fill(null),
        gridRect: null,
        dockRect: null,
    });

    const [quickToggles, setQuickToggles] = useState<Record<string, boolean>>({
        wifi: true,
        bluetooth: false,
        sound: true,
        airplane: false,
        location: false,
        battery: false,
    });

    const gridRef = useRef<HTMLDivElement>(null);
    const dockRef = useRef<HTMLDivElement>(null);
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
        setLayout(loadLayout());
    }, []);

    useEffect(() => {
        saveJSON(LAYOUT_KEY, layout);
    }, [layout]);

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
        const dockEl = dockRef.current;
        const cells: ({ x: number; y: number } | null)[] = Array(
            COLS * ROWS
        ).fill(null);
        const dock: ({ x: number; y: number } | null)[] = Array(
            MAX_DOCK
        ).fill(null);
        let gridRect: Rect | null = null;
        let dockRect: Rect | null = null;

        if (gridEl) {
            const gr = gridEl.getBoundingClientRect();
            gridRect = {
                left: gr.left,
                top: gr.top,
                right: gr.right,
                bottom: gr.bottom,
                width: gr.width,
                height: gr.height,
            };
            gridEl
                .querySelectorAll<HTMLElement>("[data-cell-index]")
                .forEach((el) => {
                    const idx = Number(el.dataset.cellIndex);
                    const r = el.getBoundingClientRect();
                    cells[idx] = {
                        x: r.left + r.width / 2,
                        y: r.top + r.height / 2,
                    };
                });
        }

        if (dockEl) {
            const dr = dockEl.getBoundingClientRect();
            dockRect = {
                left: dr.left,
                top: dr.top,
                right: dr.right,
                bottom: dr.bottom,
                width: dr.width,
                height: dr.height,
            };
            dockEl
                .querySelectorAll<HTMLElement>("[data-dock-slot]")
                .forEach((el) => {
                    const idx = Number(el.dataset.dockSlot);
                    const r = el.getBoundingClientRect();
                    dock[idx] = {
                        x: r.left + r.width / 2,
                        y: r.top + r.height / 2,
                    };
                });
        }

        setCenters({ cells, dock, gridRect, dockRect });
    }, []);

    useLayoutEffect(() => {
        if (activeWin) return;
        measure();
        const ro = new ResizeObserver(() => measure());
        if (gridRef.current) ro.observe(gridRef.current);
        if (dockRef.current) ro.observe(dockRef.current);
        window.addEventListener("resize", measure);
        window.addEventListener("orientationchange", measure);
        window.visualViewport?.addEventListener("resize", measure);
        return () => {
            ro.disconnect();
            window.removeEventListener("resize", measure);
            window.removeEventListener("orientationchange", measure);
            window.visualViewport?.removeEventListener("resize", measure);
        };
    }, [activeWin, measure, fontSize]);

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
        currentPage: number
    ): { x: number; y: number } | null => {
        if (from === "dock") {
            const idx = l.dock.indexOf(id);
            if (idx >= 0 && c.dock[idx]) return c.dock[idx];
        } else {
            const pos = l.grid[id];
            if (pos && pos.page === currentPage) {
                const cell = c.cells[pos.row * COLS + pos.col];
                if (cell) return cell;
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
                pageRef.current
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
                    /* */
                }
            }
        },
        [clearLongPress]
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

            const next = computeMovedLayout(cur, id, target);
            dragLayoutRef.current = next;
            setDragLayout(next);
        },
        []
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
                /* */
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

            const target = hitTest(
                fingerX,
                fingerY,
                centersRef.current,
                pageRef.current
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
            /* */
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
            /* */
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
            /* */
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
            /* */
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
    }, [L, page]);

    const ready = !!centers.gridRect && !!centers.dockRect;

    const quickTiles = [
        ...QUICK_TILES_DECOR.slice(0, 2),
        { id: "theme", label: theme === "dark" ? "Dark" : "Light", Icon: theme === "dark" ? Moon : Sun, kind: "theme" as const },
        { id: "settings", label: "Settings", Icon: SettingsIcon, kind: "settings" as const },
        ...QUICK_TILES_DECOR.slice(2),
    ];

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

            {/* Status bar / pull-down zone */}
            <div
                data-status-bar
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
                    <span className="text-[11px] text-os-muted truncate">
                        {dateShort}
                    </span>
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

                        <div
                            ref={gridRef}
                            className="flex-1 relative min-h-0 mx-0.5"
                        >
                            {/* 4×5 invisible cell grid for measurement & drop outline */}
                            <div
                                className="relative z-10 h-full grid"
                                style={{
                                    gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                                    gridTemplateRows: `repeat(${ROWS}, 1fr)`,
                                }}
                            >
                                {Array.from({ length: ROWS * COLS }).map(
                                    (_, i) => {
                                        const col = i % COLS;
                                        const row = Math.floor(i / COLS);
                                        const isHover =
                                            hover?.zone === "grid" &&
                                            hover.page === page &&
                                            hover.col === col &&
                                            hover.row === row &&
                                            !!drag;

                                        return (
                                            <div
                                                key={i}
                                                data-cell
                                                data-cell-index={i}
                                                data-page={page}
                                                data-col={col}
                                                data-row={row}
                                                className="relative flex items-center justify-center"
                                            >
                                                {isHover && (
                                                    <div
                                                        className="rounded-[21px] border pointer-events-none"
                                                        style={{
                                                            width: ICON + 10,
                                                            height: ICON + 10,
                                                            borderColor:
                                                                "color-mix(in srgb, var(--os-text) 32%, transparent)",
                                                        }}
                                                    />
                                                )}
                                            </div>
                                        );
                                    }
                                )}
                            </div>

                            {/* Samsung-style edit dots: 3 internal columns × row lines 1..ROWS */}
                            {editing && (
                                <div
                                    className="absolute inset-0 pointer-events-none z-20"
                                    aria-hidden
                                >
                                    {Array.from({ length: ROWS }).map(
                                        (_, rIdx) => {
                                            const rowLine = rIdx + 1;
                                            return Array.from({
                                                length: COLS - 1,
                                            }).map((_, cIdx) => {
                                                const colLine = cIdx + 1;
                                                return (
                                                    <span
                                                        key={`${colLine}-${rowLine}`}
                                                        className="absolute w-[3px] h-[3px] rounded-[0.5px]"
                                                        style={{
                                                            left: `${
                                                                (colLine /
                                                                    COLS) *
                                                                100
                                                            }%`,
                                                            top: `${
                                                                (rowLine /
                                                                    ROWS) *
                                                                100
                                                            }%`,
                                                            transform:
                                                                "translate(-50%, -50%)",
                                                            backgroundColor:
                                                                "color-mix(in srgb, var(--os-text) 22%, transparent)",
                                                        }}
                                                    />
                                                );
                                            });
                                        }
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Page indicator */}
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
                                    className={`h-1.5 rounded-full transition-all ${
                                        i === page
                                            ? "w-5 bg-os-text/90"
                                            : "w-1.5 bg-os-text/35"
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Dock / bottom panel */}
            {!activeWin && (
                <div className="shrink-0 px-3 pb-2 z-40">
                    <div
                        ref={dockRef}
                        className="flex items-stretch justify-around gap-1 p-2 rounded-[28px] bg-os-panel/75 backdrop-blur-2xl border border-os-border shadow-2xl"
                        style={{ minHeight: ICON + 16 }}
                    >
                        {Array.from({ length: MAX_DOCK }).map((_, index) => {
                            const isHover =
                                hover?.zone === "dock" &&
                                hover.dockIndex === index &&
                                !!drag;
                            return (
                                <div
                                    key={`dock-slot-${index}`}
                                    data-dock-slot={index}
                                    className="flex-1 flex items-center justify-center relative"
                                    style={{ minHeight: ICON }}
                                >
                                    {isHover && (
                                        <div
                                            className="rounded-[21px] border pointer-events-none"
                                            style={{
                                                width: ICON + 8,
                                                height: ICON + 8,
                                                borderColor:
                                                    "color-mix(in srgb, var(--os-text) 32%, transparent)",
                                            }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Flat icon layer (grid + dock together → seamless cross-zone drag) */}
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
                            const c = centers.dock[item.dockIndex!];
                            if (c) {
                                cx = c.x;
                                cy = c.y;
                            } else if (centers.dockRect) {
                                const dr = centers.dockRect;
                                cx =
                                    dr.left +
                                    ((item.dockIndex! + 0.5) / MAX_DOCK) *
                                        dr.width;
                                cy = dr.top + dr.height / 2;
                            }
                        } else {
                            const c =
                                centers.cells[item.row! * COLS + item.col!];
                            if (c) {
                                cx = c.x;
                                cy = c.y;
                            } else if (centers.gridRect) {
                                const gr = centers.gridRect;
                                cx =
                                    gr.left +
                                    ((item.col! + 0.5) / COLS) * gr.width;
                                cy =
                                    gr.top +
                                    ((item.row! + 0.5) / ROWS) * gr.height;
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
                                <ItemButton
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
                                </ItemButton>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Quick settings sheet — Samsung One UI style */}
            {sheetOpen && (
                <>
                    <motion.div
                        data-sheet
                        className="absolute inset-0 z-[80] bg-black/45 backdrop-blur-[2px]"
                        style={{ opacity: backdropOpacity }}
                        onClick={closeSheet}
                    />
                    <motion.div
                        data-sheet
                        className="absolute top-0 left-0 right-0 z-[90]"
                        style={{
                            y: sheetY,
                            paddingTop: "env(safe-area-inset-top)",
                        }}
                    >
                        <div className="rounded-b-[30px] bg-os-panel/95 backdrop-blur-2xl border-b border-os-border shadow-2xl px-4 pt-2 pb-5">
                            <div
                                onPointerDown={onPullPointerDown}
                                onPointerMove={onPullPointerMove}
                                onPointerUp={onPullPointerUp}
                                onPointerCancel={onPullPointerUp}
                                className="touch-none select-none"
                            >
                                <div className="flex justify-center mb-3">
                                    <div className="w-10 h-1 rounded-full bg-os-muted/40" />
                                </div>

                                {/* Header */}
                                <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className="w-8 h-8 rounded-[10px] bg-accent/15 border border-accent/40 flex items-center justify-center overflow-hidden p-1 shrink-0">
                                            <Image
                                                src={logoSrc}
                                                alt="SRZA OS"
                                                width={22}
                                                height={22}
                                                className="object-contain w-full h-full"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-os-text leading-tight">
                                                SRZA{" "}
                                                <span className="text-accent">
                                                    OS
                                                </span>
                                            </div>
                                            <div className="text-[10px] text-os-muted leading-tight truncate">
                                                Personal Portfolio System
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="text-xl font-semibold tabular-nums tracking-tight text-os-text leading-none">
                                            {time ?? "--:--"}
                                        </div>
                                        <div className="text-[10px] text-os-muted mt-0.5">
                                            {dateShort}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Quick tiles — 4-col × 2-row */}
                            <div className="grid grid-cols-4 gap-2.5 mt-4">
                                {quickTiles.map((tile) => {
                                    const isTheme =
                                        "kind" in tile &&
                                        tile.kind === "theme";
                                    const isSettings =
                                        "kind" in tile &&
                                        tile.kind === "settings";
                                    const isToggle =
                                        !("kind" in tile);
                                    const active = isTheme
                                        ? true
                                        : isSettings
                                        ? true
                                        : isToggle
                                        ? !!quickToggles[tile.id]
                                        : false;
                                    const Icon = tile.Icon;

                                    return (
                                        <button
                                            key={tile.id}
                                            type="button"
                                            onClick={() => {
                                                if (isTheme) {
                                                    setTheme(
                                                        theme === "dark"
                                                            ? "light"
                                                            : "dark"
                                                    );
                                                } else if (isSettings) {
                                                    closeSheet();
                                                    openApp(
                                                        "settings" as AppId
                                                    );
                                                } else if (isToggle) {
                                                    setQuickToggles((q) => ({
                                                        ...q,
                                                        [tile.id]:
                                                            !q[tile.id],
                                                    }));
                                                }
                                            }}
                                            className={`relative flex flex-col items-center justify-center gap-1 aspect-square rounded-[18px] border transition-all active:scale-95 ${
                                                active
                                                    ? "bg-accent/20 border-accent/45 text-accent"
                                                    : "bg-os-card border-os-border text-os-muted"
                                            }`}
                                        >
                                            <Icon size={21} />
                                            <span className="text-[9.5px] font-medium leading-none">
                                                {tile.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Text size slider */}
                            <div className="rounded-2xl border border-os-border bg-os-card/70 px-4 py-3 mt-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2 text-os-text">
                                        <Type
                                            size={15}
                                            className="text-accent"
                                        />
                                        <span className="text-xs font-medium">
                                            Text size
                                        </span>
                                    </div>
                                    <span className="text-[11px] font-mono text-os-muted">
                                        {fontSize}px
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[11px] text-os-muted">
                                        A
                                    </span>
                                    <input
                                        type="range"
                                        min={MIN_FONT_SIZE}
                                        max={MAX_FONT_SIZE}
                                        step={1}
                                        value={fontSize}
                                        onChange={(e) =>
                                            setFontSize(
                                                Number(e.target.value)
                                            )
                                        }
                                        className="flex-1 accent-[var(--accent)]"
                                        style={{ touchAction: "auto" }}
                                        onPointerDown={(e) =>
                                            e.stopPropagation()
                                        }
                                    />
                                    <span className="text-base text-os-muted font-medium">
                                        A
                                    </span>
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
    dragging,
    showLabel,
    children,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
}: {
    id: ItemId;
    label: string;
    editing: boolean;
    dragging: boolean;
    showLabel: boolean;
    children: React.ReactNode;
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => void;
}) {
    return (
        <button
            type="button"
            data-item-id={id}
            aria-label={label}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            onContextMenu={(e) => e.preventDefault()}
            className={`relative touch-none select-none flex items-center justify-center ${
                editing && !dragging ? "srza-jiggle" : ""
            }`}
            style={{
                width: ICON,
                height: ICON,
                pointerEvents: "auto",
                touchAction: "none",
            }}
        >
            <div
                className="transition-transform duration-100"
                style={{
                    transform: dragging ? "scale(1.08)" : "scale(1)",
                    transformOrigin: "center",
                }}
            >
                <div
                    className={`flex items-center justify-center bg-os-card border border-os-border ${
                        dragging
                            ? "shadow-2xl ring-1 ring-os-text/25"
                            : "shadow-sm"
                    }`}
                    style={{
                        width: ICON,
                        height: ICON,
                        borderRadius: ICON_RADIUS,
                    }}
                >
                    {children}
                </div>
            </div>

            {showLabel && (
                <span
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-1 text-[10.5px] leading-tight text-os-text/90 text-center truncate pointer-events-none"
                    style={{ width: ICON + 16 }}
                >
                    {label}
                </span>
            )}
        </button>
    );
}