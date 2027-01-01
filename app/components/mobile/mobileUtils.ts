// app/components/mobileUtils.ts
import { APP_LIST, type AppId } from "@/app/lib/apps";
import { loadJSON } from "@/app/lib/storage";

export const COLS_MIN = 4;
export const COLS_MAX = 7;
export const ROWS_MIN = 3;
export const ROWS_MAX = 7;

export const LONG_PRESS_MS = 350;
export const LAYOUT_KEY = "mobileHomeLayout_v6";
export const SHEET_MAX = 440;

export const ICON = 54;
export const ICON_RADIUS = 17;
export const LABEL_H = 18;
export const CELL_W = ICON;
export const CELL_H = ICON + LABEL_H;
export const GRID_GAP_X = 10;
export const GRID_GAP_Y = 10;

export const MAX_DOCK = 4;
export const DOCK_PAD_X = 10;
export const DOCK_PAD_Y = 10;
export const DOCK_GAP = 6;
export const DOCK_PANEL_H = ICON + DOCK_PAD_Y * 2;
export const DOCK_ZONE_H = DOCK_PANEL_H + 8;

export const PHONE_ID = "__phone__" as const;
export const PHONE_TEL = "tel:+989934347502";

export const LAYOUT_TRANSITION =
    "transform 100ms cubic-bezier(0.3, 0.9, 0.4, 1)";

export type ItemId = AppId | typeof PHONE_ID;
export type CellPos = { page: number; col: number; row: number };
export type LayoutState = {
    grid: Record<string, CellPos>;
    dock: ItemId[];
    pageCount: number;
};

export type DragState = {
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

export type HitTarget =
    | { zone: "grid"; page: number; col: number; row: number }
    | { zone: "dock"; dockIndex: number };

export type Rect = {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
};

export type Centers = {
    gridRect: Rect | null;
    dockZoneRect: Rect | null;
};

export const STABLE_ORDER = new Map<string, number>();
STABLE_ORDER.set(PHONE_ID, -1);
APP_LIST.forEach((a, i) => STABLE_ORDER.set(a.id, i));

export function appIds(): AppId[] {
    return APP_LIST.filter((a) => a.id !== "settings").map(
        (a) => a.id as AppId
    );
}

export function cloneLayout(l: LayoutState): LayoutState {
    return {
        grid: Object.fromEntries(
            Object.entries(l.grid).map(([k, v]) => [k, { ...v }])
        ),
        dock: [...l.dock],
        pageCount: l.pageCount,
    };
}

export function rectOf(r: DOMRect): Rect {
    return {
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
    };
}

export function rectEqual(a: Rect | null, b: Rect | null): boolean {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return (
        a.left === b.left &&
        a.top === b.top &&
        a.width === b.width &&
        a.height === b.height
    );
}

export function dockWidth(count: number) {
    if (count <= 0) return 0;
    return count * ICON + (count - 1) * DOCK_GAP + DOCK_PAD_X * 2;
}

export function cellHeightOf(gr: Rect, rows: number): number {
    const available = gr.height - GRID_GAP_Y * (rows - 1);
    return Math.max(ICON * 0.75, available / rows);
}

export function gridCenterOf(
    gr: Rect,
    col: number,
    row: number,
    rows: number
) {
    const cellH = cellHeightOf(gr, rows);
    const strideX = CELL_W + GRID_GAP_X;
    const strideY = cellH + GRID_GAP_Y;
    return {
        x: gr.left + col * strideX + ICON / 2,
        y: gr.top + row * strideY + ICON / 2,
    };
}

export function dockCenterOf(
    dz: Rect,
    dockIndex: number,
    dockCount: number
) {
    const w = dockWidth(dockCount);
    const left = dz.left + dz.width / 2 - w / 2;
    const panelTop = dz.top + (dz.height - DOCK_PANEL_H) / 2;
    return {
        x: left + DOCK_PAD_X + dockIndex * (ICON + DOCK_GAP) + ICON / 2,
        y: panelTop + DOCK_PANEL_H / 2,
    };
}

export function getResponsiveGrid(viewportW: number, viewportH: number) {
    const availW = Math.max(200, viewportW - 24);
    let cols = Math.floor((availW + GRID_GAP_X) / (CELL_W + GRID_GAP_X));
    cols = Math.max(COLS_MIN, Math.min(COLS_MAX, cols));

    const availH = Math.max(260, viewportH - 36 - DOCK_ZONE_H - 28 - 24);
    let rows = Math.floor((availH + GRID_GAP_Y) / (CELL_H + GRID_GAP_Y));
    rows = Math.max(ROWS_MIN, Math.min(ROWS_MAX, rows));

    return { cols, rows };
}

function findFreeCell(
    _grid: Record<string, CellPos>,
    _dock: ItemId[],
    _id: ItemId,
    startPage: number,
    cols: number,
    rows: number,
    occupied: Set<string>
): CellPos {
    for (let p = startPage; p < startPage + 6; p++) {
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const key = `${p},${c},${r}`;
                if (occupied.has(key)) continue;
                return { page: p, col: c, row: r };
            }
        }
    }
    return { page: startPage + 6, col: 0, row: 0 };
}

export function defaultLayout(cols: number, rows: number): LayoutState {
    const ids = appIds();
    const dockApps = ids.slice(0, Math.min(MAX_DOCK - 1, ids.length));
    const dock: ItemId[] = [PHONE_ID, ...(dockApps as ItemId[])];
    const dockSet = new Set<string>(dock);
    const remaining = ids.filter((id) => !dockSet.has(id));
    const grid: Record<string, CellPos> = {};
    const perPage = cols * rows;

    remaining.forEach((id, i) => {
        grid[id] = {
            page: Math.floor(i / perPage),
            col: i % cols,
            row: Math.floor((i % perPage) / cols),
        };
    });

    return {
        grid,
        dock,
        pageCount: Math.max(1, Math.ceil(remaining.length / perPage)),
    };
}

export function reflowLayout(
    layout: LayoutState,
    cols: number,
    rows: number
): LayoutState {
    const next = cloneLayout(layout);
    const dock = next.dock
        .filter((id, i, arr) => arr.indexOf(id) === i)
        .slice(0, MAX_DOCK);
    next.dock = dock;
    const dockSet = new Set<string>(dock);
    const valid = new Set<string>(appIds());
    const occupied = new Set<string>();
    const grid: Record<string, CellPos> = {};

    for (const [id, pos] of Object.entries(next.grid)) {
        if (!valid.has(id) || dockSet.has(id)) continue;
        const page = Math.max(0, pos.page);
        const col = Math.max(0, Math.min(cols - 1, pos.col));
        const row = Math.max(0, Math.min(rows - 1, pos.row));
        const key = `${page},${col},${row}`;
        if (occupied.has(key)) {
            const free = findFreeCell(grid, dock, id as ItemId, page, cols, rows, occupied);
            grid[id] = free;
            occupied.add(`${free.page},${free.col},${free.row}`);
        } else {
            grid[id] = { page, col, row };
            occupied.add(key);
        }
    }

    next.grid = grid;

    for (const id of appIds()) {
        if (dockSet.has(id) || next.grid[id]) continue;
        const free = findFreeCell(next.grid, dock, id, 0, cols, rows, occupied);
        next.grid[id] = free;
        occupied.add(`${free.page},${free.col},${free.row}`);
    }

    let maxPage = 0;
    for (const pos of Object.values(next.grid)) {
        maxPage = Math.max(maxPage, pos.page);
    }
    next.pageCount = Math.max(1, next.pageCount, maxPage + 1);
    return next;
}

export function loadLayout(cols: number, rows: number): LayoutState {
    const raw = loadJSON<Partial<LayoutState> | null>(LAYOUT_KEY, null);
    if (!raw || !raw.grid) return defaultLayout(cols, rows);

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
                page: Math.max(0, pos.page),
                col: pos.col,
                row: pos.row,
            };
        }
    }

    let dock: ItemId[] = Array.isArray(raw.dock)
        ? raw.dock.filter(
            (id): id is ItemId =>
                id === PHONE_ID || validIds.has(id as string)
        )
        : defaultLayout(cols, rows).dock;

    dock = Array.from(new Set(dock)).slice(0, MAX_DOCK);
    const dockSet = new Set<string>(dock);
    for (const id of dockSet) delete grid[id];

    return reflowLayout(
        {
            grid,
            dock,
            pageCount: Math.max(1, raw.pageCount ?? 1),
        },
        cols,
        rows
    );
}

export function placeFree(
    state: LayoutState,
    id: ItemId,
    pagePref: number,
    cols: number,
    rows: number
) {
    for (let p = pagePref; p < pagePref + 4; p++) {
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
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

export function computeMovedLayout(
    state: LayoutState,
    id: ItemId,
    target: HitTarget,
    cols: number,
    rows: number
): LayoutState {
    const next = cloneLayout(state);
    const fromDockIdx = next.dock.indexOf(id);
    const fromGridPos = next.grid[id];

    if (target.zone === "dock") {
        const clampedDock = Math.max(
            0,
            Math.min(target.dockIndex, MAX_DOCK - 1)
        );
        if (fromDockIdx === clampedDock) return state;
    } else {
        const tc = Math.max(0, Math.min(cols - 1, target.col));
        const tr = Math.max(0, Math.min(rows - 1, target.row));
        if (
            fromGridPos &&
            fromGridPos.page === target.page &&
            fromGridPos.col === tc &&
            fromGridPos.row === tr
        ) {
            return state;
        }
    }

    if (fromDockIdx !== -1) next.dock.splice(fromDockIdx, 1);
    if (fromGridPos) delete next.grid[id];

    if (target.zone === "dock") {
        const idx = Math.max(
            0,
            Math.min(target.dockIndex, MAX_DOCK - 1)
        );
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
                placeFree(next, kicked, 0, cols, rows);
            }
        }
        return next;
    }

    const page = target.page;
    const col = Math.max(0, Math.min(cols - 1, target.col));
    const row = Math.max(0, Math.min(rows - 1, target.row));
    let occupant: string | null = null;

    for (const [oid, pos] of Object.entries(next.grid)) {
        if (oid === id) continue;
        if (pos.page === page && pos.col === col && pos.row === row) {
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
            placeFree(next, occupant as ItemId, page, cols, rows);
        }
    }

    next.grid[id] = { page, col, row };
    next.pageCount = Math.max(next.pageCount, page + 1);
    return next;
}

export function hitTest(
    x: number,
    y: number,
    c: Centers,
    page: number,
    opts: {
        dockCount: number;
        fromDock: boolean;
        cols: number;
        rows: number;
    }
): HitTarget | null {
    const { dockCount, fromDock, cols, rows } = opts;
    const dz = c.dockZoneRect;
    if (dz) {
        const inDock =
            x >= dz.left - 16 &&
            x <= dz.right + 16 &&
            y >= dz.top - 40 &&
            y <= dz.bottom + 16;

        if (inDock) {
            if (dockCount <= 0) return { zone: "dock", dockIndex: 0 };

            const targetCount = fromDock
                ? dockCount
                : Math.min(MAX_DOCK, dockCount + 1);

            const panelW = dockWidth(targetCount);
            const centerX = dz.left + dz.width / 2;
            const panelLeft = centerX - panelW / 2;

            let bestIdx = 0;
            let bestDist = Infinity;
            for (let i = 0; i < targetCount; i++) {
                const cx =
                    panelLeft +
                    DOCK_PAD_X +
                    i * (ICON + DOCK_GAP) +
                    ICON / 2;
                const d = Math.abs(x - cx);
                if (d < bestDist) {
                    bestDist = d;
                    bestIdx = i;
                }
            }
            return { zone: "dock", dockIndex: bestIdx };
        }
    }

    const gr = c.gridRect;
    if (gr) {
        const padX = 22;
        const padY = 22;
        if (
            x >= gr.left - padX &&
            x <= gr.right + padX &&
            y >= gr.top - padY &&
            y <= gr.bottom + padY
        ) {
            const cellH = cellHeightOf(gr, rows);
            const strideX = CELL_W + GRID_GAP_X;
            const strideY = cellH + GRID_GAP_Y;
            const col = Math.max(
                0,
                Math.min(
                    cols - 1,
                    Math.round((x - gr.left - ICON / 2) / strideX)
                )
            );
            const row = Math.max(
                0,
                Math.min(
                    rows - 1,
                    Math.round((y - gr.top - ICON / 2) / strideY)
                )
            );
            return { zone: "grid", page, col, row };
        }
    }

    return null;
}

export function sameTarget(
    a: HitTarget | null,
    b: HitTarget | null
): boolean {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    if (a.zone !== b.zone) return false;
    if (a.zone === "dock" && b.zone === "dock")
        return a.dockIndex === b.dockIndex;
    if (a.zone === "grid" && b.zone === "grid")
        return a.page === b.page && a.col === b.col && a.row === b.row;
    return false;
}