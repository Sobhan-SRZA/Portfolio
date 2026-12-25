"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence } from "framer-motion";
import { useWindowStore, type WindowState } from "../store/useWindowStore";
import { Window } from "./Window";
import { APP_LIST, APPS, appToWindowState, type AppId } from "../lib/apps";
import { STORAGE_KEYS, loadJSON, saveJSON } from "../lib/storage";

const GRID_X = 16, GRID_Y = 16, CELL_W = 84, CELL_H = 88;
const ICON_W = 80, ICON_H = 84, DRAG_THRESHOLD = 5;

type GridPos = { col: number; row: number };

type SavedWindow = {
    id: string;
    title: string;
    icon: string;
    x: number;
    y: number;
    width: number;
    height: number;
    isMinimized: boolean;
    isMaximized: boolean;
    zIndex: number;
};

function findNearestFreeCell(
    targetCol: number, targetRow: number,
    occupied: Set<string>, maxCols: number, maxRows: number
): GridPos {
    const key = (c: number, r: number) => `${c},${r}`;
    if (!occupied.has(key(targetCol, targetRow))) return { col: targetCol, row: targetRow };
    for (let radius = 1; radius <= 20; radius++) {
        for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
                if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
                const c = targetCol + dx, r = targetRow + dy;
                if (c < 0 || r < 0 || c > maxCols || r > maxRows) continue;
                if (!occupied.has(key(c, r))) return { col: c, row: r };
            }
        }
    }
    return { col: targetCol, row: targetRow };
}

export function Desktop() {
    const windows = useWindowStore((s) => s.windows);
    const openWindow = useWindowStore((s) => s.openWindow);
    const hydrateWindows = useWindowStore((s) => s.hydrateWindows);

    const containerRef = useRef<HTMLDivElement>(null);
    const dragDistanceRef = useRef(0);
    const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
    const [positions, setPositions] = useState<Record<string, GridPos>>({});
    const [dragState, setDragState] = useState<{
        id: string; startPointerX: number; startPointerY: number;
        currentLeft: number; currentTop: number; moved: boolean;
    } | null>(null);

    const desktopIcons = APP_LIST.map((app) => ({
        id: app.id as AppId, label: app.title, Icon: app.Icon,
    }));

    const getPos = (id: string, index: number): GridPos =>
        positions[id] ?? { col: 0, row: index };
    const pixelX = (col: number) => GRID_X + col * CELL_W;
    const pixelY = (row: number) => GRID_Y + row * CELL_H;

    // ─── Load persisted desktop icon positions ───
    useEffect(() => {
        const saved = loadJSON<Record<string, GridPos>>(STORAGE_KEYS.DESKTOP_POSITIONS, {});
        if (Object.keys(saved).length > 0) {
            setPositions(saved);
        }
    }, []);

    // ─── Save positions on change (skip empty) ───
    useEffect(() => {
        if (Object.keys(positions).length === 0) return;
        saveJSON(STORAGE_KEYS.DESKTOP_POSITIONS, positions);
    }, [positions]);

    // ─── Restore persisted windows on mount ───
    useEffect(() => {
        const saved = loadJSON<SavedWindow[]>(STORAGE_KEYS.WINDOWS, []);
        if (saved.length === 0) return;
        const restored = saved.map((s) => {
            const app = APPS[s.id as AppId];
            if (!app) return null;
            return {
                ...s,
                title: app.title,
                icon: app.emojiIcon,
                content: app.content,
            } as WindowState;
        }).filter((w): w is WindowState => w !== null);
        if (restored.length > 0) {
            const activeId = saved.find((s) => !s.isMinimized)?.id ?? null;
            hydrateWindows(restored, activeId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ─── Save windows on change (skip initial mount) ───
    const didMountWindows = useRef(false);
    useEffect(() => {
        if (!didMountWindows.current) {
            didMountWindows.current = true;
            return;
        }
        const serializable: SavedWindow[] = windows.map((w) => ({
            id: w.id, title: w.title, icon: w.icon,
            x: w.x, y: w.y, width: w.width, height: w.height,
            isMinimized: w.isMinimized, isMaximized: w.isMaximized, zIndex: w.zIndex,
        }));
        saveJSON(STORAGE_KEYS.WINDOWS, serializable);
    }, [windows]);

    const onPointerDown = (itemId: string, index: number) =>
        (e: ReactPointerEvent<HTMLDivElement>) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            dragDistanceRef.current = 0;
            const p = getPos(itemId, index);
            setDragState({
                id: itemId,
                startPointerX: e.clientX, startPointerY: e.clientY,
                currentLeft: pixelX(p.col), currentTop: pixelY(p.row), moved: false,
            });
        };

    const onPointerMove = (itemId: string, index: number) =>
        (e: ReactPointerEvent<HTMLDivElement>) => {
            if (!dragState || dragState.id !== itemId) return;
            const dx = e.clientX - dragState.startPointerX;
            const dy = e.clientY - dragState.startPointerY;
            const dist = Math.hypot(dx, dy);
            dragDistanceRef.current = Math.max(dragDistanceRef.current, dist);
            const p = getPos(itemId, index);
            setDragState({
                ...dragState,
                currentLeft: pixelX(p.col) + dx,
                currentTop: pixelY(p.row) + dy,
                moved: dragState.moved || dist > DRAG_THRESHOLD,
            });
        };

    const onPointerUp = (itemId: string, index: number) =>
        (e: ReactPointerEvent<HTMLDivElement>) => {
            if (!dragState || dragState.id !== itemId) return;
            e.currentTarget.releasePointerCapture(e.pointerId);
            if (!dragState.moved) { setDragState(null); return; }
            const el = containerRef.current;
            const maxCols = el ? Math.floor((el.clientWidth - GRID_X - ICON_W) / CELL_W) : 15;
            const maxRows = el ? Math.floor((el.clientHeight - GRID_Y - ICON_H) / CELL_H) : 8;
            const targetCol = Math.max(0, Math.min(maxCols, Math.round((dragState.currentLeft - GRID_X) / CELL_W)));
            const targetRow = Math.max(0, Math.min(maxRows, Math.round((dragState.currentTop - GRID_Y) / CELL_H)));
            const occupied = new Set<string>();
            desktopIcons.forEach((it, idx) => {
                if (it.id === itemId) return;
                const p = getPos(it.id, idx);
                occupied.add(`${p.col},${p.row}`);
            });
            const free = findNearestFreeCell(targetCol, targetRow, occupied, maxCols, maxRows);
            setPositions((prev) => ({ ...prev, [itemId]: free }));
            setDragState(null);
        };

    return (
        <div
            ref={containerRef}
            className="relative w-full h-screen overflow-hidden bg-[#2d3436] select-none"
            style={{
                backgroundImage:
                    "radial-gradient(circle at 20% 30%, rgba(255,224,131,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(99,110,114,0.15) 0%, transparent 50%)",
            }}
            onClick={(e) => { if (e.target === e.currentTarget) setSelectedIconId(null); }}
        >
            {desktopIcons.map((item, index) => {
                const p = getPos(item.id, index);
                const isBeingDragged = dragState?.id === item.id && dragState.moved;
                const left = isBeingDragged ? dragState.currentLeft : pixelX(p.col);
                const top = isBeingDragged ? dragState.currentTop : pixelY(p.row);
                const isSelected = selectedIconId === item.id;

                return (
                    <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onPointerDown={onPointerDown(item.id, index)}
                        onPointerMove={onPointerMove(item.id, index)}
                        onPointerUp={onPointerUp(item.id, index)}
                        onClick={(e) => {
                            if (dragDistanceRef.current > DRAG_THRESHOLD) { e.stopPropagation(); return; }
                            e.stopPropagation();
                            setSelectedIconId(item.id);
                        }}
                        onDoubleClick={(e) => {
                            if (dragDistanceRef.current > DRAG_THRESHOLD) { e.stopPropagation(); return; }
                            e.stopPropagation();
                            openWindow(appToWindowState(APPS[item.id]));
                            setSelectedIconId(null);
                        }}
                        title={`Double-click to open ${item.label}`}
                        style={{
                            position: "absolute",
                            left, top,
                            width: ICON_W, height: ICON_H,
                            cursor: "default",
                            zIndex: isSelected ? 11 : 10,
                            transition: isBeingDragged ? "none" : "left 0.2s ease-out, top 0.2s ease-out",
                            touchAction: "none",
                        }}
                        className={`flex flex-col items-center justify-center gap-1 p-2 rounded ${isSelected ? "bg-[#FFE083]/20 ring-1 ring-[#FFE083]/70" : "hover:bg-white/10"
                            }`}
                    >
                        <item.Icon size={32} className="drop-shadow-md pointer-events-none" />
                        <span className="text-[10px] text-gray-200 font-medium text-center leading-tight pointer-events-none truncate w-full">
                            {item.label}
                        </span>
                    </div>
                );
            })}

            <AnimatePresence>
                {windows.map((win) => (
                    <Window key={win.id} window={win} />
                ))}
            </AnimatePresence>
        </div>
    );
}