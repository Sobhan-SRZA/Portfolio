"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence } from "framer-motion";
import { useWindowStore, type WindowState } from "../store/useWindowStore";
import { Window } from "./Window";
import { APP_LIST, APPS, appToWindowState, type AppId, type SourceRect } from "../lib/apps";
import { STORAGE_KEYS, loadJSON, saveJSON } from "../lib/storage";

const GRID_X = 16, GRID_Y = 16, CELL_W = 92, CELL_H = 96;
const ICON_W = 88, ICON_H = 92;
const DRAG_THRESHOLD = 5;

type GridPos = { col: number; row: number };

type SavedWindow = {
    id: string; title: string; icon: string;
    x: number; y: number; width: number; height: number;
    isMinimized: boolean; isMaximized: boolean; zIndex: number;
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

    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [positions, setPositions] = useState<Record<string, GridPos>>({});

    const [dragState, setDragState] = useState<{
        draggingIds: string[];
        startPointerX: number; startPointerY: number;
        initialPositions: Record<string, { left: number; top: number }>;
        currentDelta: { dx: number; dy: number };
        moved: boolean;
        primaryItemId: string;
        primaryWasSelected: boolean;
    } | null>(null);

    const [selectionBox, setSelectionBox] = useState<{
        startX: number; startY: number; endX: number; endY: number;
    } | null>(null);

    const desktopIcons = APP_LIST
        .filter((app) => app.id !== "settings")
        .map((app) => ({
            id: app.id as AppId,
            label: app.title,
            Icon: app.Icon,
        }));

    const getPos = (id: string, index: number): GridPos =>
        positions[id] ?? { col: 0, row: index };
    const pixelX = (col: number) => GRID_X + col * CELL_W;
    const pixelY = (row: number) => GRID_Y + row * CELL_H;

    // ─── Load positions ───
    useEffect(() => {
        const saved = loadJSON<Record<string, GridPos>>(STORAGE_KEYS.DESKTOP_POSITIONS, {});
        if (Object.keys(saved).length > 0) setPositions(saved);
    }, []);
    useEffect(() => {
        if (Object.keys(positions).length === 0) return;
        saveJSON(STORAGE_KEYS.DESKTOP_POSITIONS, positions);
    }, [positions]);

    // ─── Load windows ───
    useEffect(() => {
        const saved = loadJSON<SavedWindow[]>(STORAGE_KEYS.WINDOWS, []);
        if (saved.length === 0) return;

        const restored = saved
            .filter((s) => s.id !== "settings")
            .map((s) => {
                const app = APPS[s.id as AppId];
                if (!app) return null;
                return {
                    ...s,
                    title: app.title,
                    icon: app.emojiIcon,
                    content: app.content,
                } as WindowState;
            })
            .filter((w): w is WindowState => w !== null);

        if (restored.length > 0) {
            const activeId = saved.find((s) => !s.isMinimized && s.id !== "settings")?.id ?? null;
            hydrateWindows(restored, activeId);
        }
    }, []);

    const didMountWindows = useRef(false);
    useEffect(() => {
        if (!didMountWindows.current) { didMountWindows.current = true; return; }
        const serializable: SavedWindow[] = windows.map((w) => ({
            id: w.id, title: w.title, icon: w.icon,
            x: w.x, y: w.y, width: w.width, height: w.height,
            isMinimized: w.isMinimized, isMaximized: w.isMaximized, zIndex: w.zIndex,
        }));
        saveJSON(STORAGE_KEYS.WINDOWS, serializable);
    }, [windows]);

    // ─── Icon drag handlers ───
    const onIconPointerDown = (itemId: string, index: number) =>
        (e: ReactPointerEvent<HTMLDivElement>) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            dragDistanceRef.current = 0;

            const isSelected = selectedIds.has(itemId);
            const draggingIds = isSelected ? Array.from(selectedIds) : [itemId];

            const initialPositions: Record<string, { left: number; top: number }> = {};
            draggingIds.forEach((id) => {
                const idx = desktopIcons.findIndex((it) => it.id === id);
                const p = getPos(id, idx);
                initialPositions[id] = { left: pixelX(p.col), top: pixelY(p.row) };
            });

            setDragState({
                draggingIds,
                startPointerX: e.clientX, startPointerY: e.clientY,
                initialPositions,
                currentDelta: { dx: 0, dy: 0 },
                moved: false,
                primaryItemId: itemId,
                primaryWasSelected: isSelected,
            });
        };

    const onIconPointerMove = (itemId: string) =>
        (e: ReactPointerEvent<HTMLDivElement>) => {
            if (!dragState || !dragState.draggingIds.includes(itemId)) return;

            const dx = e.clientX - dragState.startPointerX;
            const dy = e.clientY - dragState.startPointerY;
            const dist = Math.hypot(dx, dy);
            dragDistanceRef.current = Math.max(dragDistanceRef.current, dist);

            const justStarted = !dragState.moved && dist > DRAG_THRESHOLD;
            if (justStarted) {
                const isMulti = e.ctrlKey || e.metaKey || e.shiftKey;
                if (!dragState.primaryWasSelected && !isMulti) {
                    setSelectedIds(new Set([dragState.primaryItemId]));
                }
            }

            setDragState({
                ...dragState,
                currentDelta: { dx, dy },
                moved: dragState.moved || dist > DRAG_THRESHOLD,
            });
        };

    const onIconPointerUp = (itemId: string) =>
        (e: ReactPointerEvent<HTMLDivElement>) => {
            if (!dragState) return;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
            }

            // Click without drag → update selection
            if (!dragState.moved) {
                const isMulti = e.ctrlKey || e.metaKey || e.shiftKey;
                if (isMulti) {
                    setSelectedIds((prev) => {
                        const next = new Set(prev);
                        if (next.has(itemId)) next.delete(itemId);
                        else next.add(itemId);
                        return next;
                    });
                } else if (!selectedIds.has(itemId)) {
                    // Unselected icon → select only it
                    setSelectedIds(new Set([itemId]));
                }
                // Already-selected icon → keep selection (needed for drag)
                setDragState(null);
                return;
            }

            // Drag end → snap all dragged icons
            const el = containerRef.current;
            const maxCols = el ? Math.floor((el.clientWidth - GRID_X - ICON_W) / CELL_W) : 15;
            const maxRows = el ? Math.floor((el.clientHeight - GRID_Y - ICON_H) / CELL_H) : 8;

            const occupied = new Set<string>();
            desktopIcons.forEach((it, idx) => {
                if (dragState.draggingIds.includes(it.id)) return;
                const p = getPos(it.id, idx);
                occupied.add(`${p.col},${p.row}`);
            });

            const newPositions: Record<string, GridPos> = {};
            dragState.draggingIds.forEach((id) => {
                const initial = dragState.initialPositions[id];
                const newLeft = initial.left + dragState.currentDelta.dx;
                const newTop = initial.top + dragState.currentDelta.dy;
                const targetCol = Math.max(0, Math.min(maxCols, Math.round((newLeft - GRID_X) / CELL_W)));
                const targetRow = Math.max(0, Math.min(maxRows, Math.round((newTop - GRID_Y) / CELL_H)));
                const free = findNearestFreeCell(targetCol, targetRow, occupied, maxCols, maxRows);
                newPositions[id] = free;
                occupied.add(`${free.col},${free.row}`);
            });

            setPositions((prev) => ({ ...prev, ...newPositions }));
            setDragState(null);
        };

    // ─── Selection box on empty desktop ───
    const onContainerPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        const rect = containerRef.current!.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        e.currentTarget.setPointerCapture(e.pointerId);
        const isMulti = e.ctrlKey || e.metaKey || e.shiftKey;
        if (!isMulti) setSelectedIds(new Set());
        setSelectionBox({ startX: x, startY: y, endX: x, endY: y });
    };

    const onContainerPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (!selectionBox) return;
        const rect = containerRef.current!.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const newBox = { ...selectionBox, endX: x, endY: y };
        setSelectionBox(newBox);

        const x1 = Math.min(newBox.startX, newBox.endX);
        const x2 = Math.max(newBox.startX, newBox.endX);
        const y1 = Math.min(newBox.startY, newBox.endY);
        const y2 = Math.max(newBox.startY, newBox.endY);

        const intersecting = new Set<string>();
        desktopIcons.forEach((item, index) => {
            const p = getPos(item.id, index);
            const iconX = pixelX(p.col);
            const iconY = pixelY(p.row);
            if (!(iconX + ICON_W < x1 || iconX > x2 || iconY + ICON_H < y1 || iconY > y2)) {
                intersecting.add(item.id);
            }
        });
        setSelectedIds(intersecting);
    };

    const onContainerPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (!selectionBox) return;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
        setSelectionBox(null);
    };

    const openFromIcon = (itemId: AppId, index: number) => {
        const p = getPos(itemId, index);
        const sourceRect: SourceRect = {
            x: pixelX(p.col), y: pixelY(p.row),
            width: ICON_W, height: ICON_H,
        };
        openWindow(appToWindowState(APPS[itemId], sourceRect));
    };

    return (
        <div
            ref={containerRef}
            className="relative w-full h-[calc(100vh-3rem)] overflow-hidden select-none"
            style={{
                backgroundImage:
                    "radial-gradient(circle at 20% 30%, rgba(255,224,131,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(99,110,114,0.15) 0%, transparent 50%)",
            }}
            onPointerDown={onContainerPointerDown}
            onPointerMove={onContainerPointerMove}
            onPointerUp={onContainerPointerUp}
        >
            {/* Selection box */}
            {selectionBox && (
                <div
                    style={{
                        position: "absolute",
                        left: Math.min(selectionBox.startX, selectionBox.endX),
                        top: Math.min(selectionBox.startY, selectionBox.endY),
                        width: Math.abs(selectionBox.endX - selectionBox.startX),
                        height: Math.abs(selectionBox.endY - selectionBox.startY),
                        border: "1px solid #FFE083",
                        backgroundColor: "rgba(255, 224, 131, 0.1)",
                        pointerEvents: "none",
                        zIndex: 20,
                    }}
                />
            )}

            {desktopIcons.map((item, index) => {
                const p = getPos(item.id, index);
                const isDragging = !!dragState?.draggingIds.includes(item.id) && dragState.moved;

                // موقعیت پایه از گرید
                const baseX = pixelX(p.col);
                const baseY = pixelY(p.row);

                // دلتا فقط در حین درگ واقعی اعمال می‌شه
                const deltaX = isDragging ? dragState!.currentDelta.dx : 0;
                const deltaY = isDragging ? dragState!.currentDelta.dy : 0;

                const isSelected = selectedIds.has(item.id);
                const isPrimaryDrag = dragState?.primaryItemId === item.id && isDragging;

                return (
                    <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        onPointerDown={onIconPointerDown(item.id, index)}
                        onPointerMove={onIconPointerMove(item.id)}
                        onPointerUp={onIconPointerUp(item.id)}
                        onDoubleClick={(e) => {
                            e.stopPropagation();
                            if (dragDistanceRef.current > DRAG_THRESHOLD) return;
                            openFromIcon(item.id, index);
                        }}
                        title={`Double-click to open ${item.label}`}
                        style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            width: ICON_W,
                            height: ICON_H,
                            // ✅ transform به جای left/top → GPU-accelerated، بدون layout reflow
                            transform: `translate3d(${baseX + deltaX}px, ${baseY + deltaY}px, 0)`,
                            // ✅ ترنزیشن کوتاه و تند مثل ویندوز
                            transition: isDragging
                                ? "none"
                                : "transform 100ms cubic-bezier(0.3, 0.9, 0.4, 1)",
                            // ✅ GPU layer hint
                            willChange: "transform",
                            cursor: "default",
                            zIndex: isPrimaryDrag ? 25 : isSelected ? 12 : 11,
                            touchAction: "none",
                        }}
                        className={`flex flex-col items-center justify-center gap-1 p-2 rounded ${isSelected
                            ? "bg-[#FFE083]/20 ring-1 ring-[#FFE083]/70"
                            : "hover:bg-white/10"
                            }`}
                    >
                        <item.Icon size={36} className="drop-shadow-md pointer-events-none" />
                        <span className="text-xs text-gray-200 font-medium text-center leading-tight pointer-events-none truncate w-full">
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