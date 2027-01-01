import { create } from "zustand";
import React from "react";
import { SourceRect } from "../lib/apps";

export interface WindowState {
    id: string;
    title: string;
    icon: string;
    content: React.ReactNode;
    x: number;
    y: number;
    width: number;
    height: number;
    isMinimized: boolean;
    isMaximized: boolean;
    zIndex: number;
    sourceRect?: SourceRect;
}

interface WindowStore {
    windows: WindowState[];
    activeWindowId: string | null;
    openWindow: (win: Omit<WindowState, "zIndex" | "isMinimized" | "isMaximized">) => void;
    closeWindow: (id: string) => void;
    minimizeWindow: (id: string) => void;
    maximizeWindow: (id: string) => void;
    focusWindow: (id: string) => void;
    updateWindowPosition: (id: string, x: number, y: number) => void;
    updateWindowSize: (id: string, width: number, height: number) => void;
    hydrateWindows: (windows: WindowState[], activeWindowId: string | null) => void;
}

/**
 * zIndex را 1..N نرمال می‌کند اما ترتیب آرایه‌ی windows را دست نمی‌زند
 * تا ترتیب اپ‌ها در تسکبار با فوکوس/مینیمایز عوض نشود.
 */
function normalizeZ(
    windows: WindowState[],
    topId: string | null = null
): WindowState[] {
    const sorted = [...windows].sort((a, b) => a.zIndex - b.zIndex);
    const ordered = topId
        ? [
            ...sorted.filter((w) => w.id !== topId),
            ...sorted.filter((w) => w.id === topId),
        ]
        : sorted;

    const rank = new Map<string, number>();
    ordered.forEach((w, i) => rank.set(w.id, i + 1));

    return windows.map((w) => ({
        ...w,
        zIndex: rank.get(w.id) ?? w.zIndex,
    }));
}

export const useWindowStore = create<WindowStore>((set, get) => ({
    windows: [],
    activeWindowId: null,

    openWindow: (newWin) => {
        const existing = get().windows.find((w) => w.id === newWin.id);
        if (existing) {
            get().focusWindow(newWin.id);
            if (existing.isMinimized) {
                set((state) => ({
                    windows: state.windows.map((w) =>
                        w.id === newWin.id ? { ...w, isMinimized: false } : w
                    ),
                }));
            }
            return;
        }

        const win: WindowState = {
            ...newWin,
            isMinimized: false,
            isMaximized: false,
            zIndex: get().windows.length + 1,
        };

        set({
            windows: normalizeZ([...get().windows, win], newWin.id),
            activeWindowId: newWin.id,
        });
    },

    closeWindow: (id) =>
        set((state) => {
            const remaining = state.windows.filter((w) => w.id !== id);
            const nextActive =
                state.activeWindowId === id ? null : state.activeWindowId;

            return {
                windows: normalizeZ(remaining, nextActive),
                activeWindowId: nextActive,
            };
        }),

    minimizeWindow: (id) =>
        set((state) => ({
            windows: state.windows.map((w) =>
                w.id === id ? { ...w, isMinimized: true } : w
            ),
            activeWindowId:
                state.activeWindowId === id ? null : state.activeWindowId,
        })),

    maximizeWindow: (id) =>
        set((state) => ({
            windows: state.windows.map((w) =>
                w.id === id ? { ...w, isMaximized: !w.isMaximized } : w
            ),
        })),

    focusWindow: (id) => {
        set((state) => ({
            windows: normalizeZ(state.windows, id).map((w) =>
                w.id === id ? { ...w, isMinimized: false } : w
            ),
            activeWindowId: id,
        }));
    },

    updateWindowPosition: (id, x, y) =>
        set((state) => ({
            windows: state.windows.map((w) =>
                w.id === id ? { ...w, x, y } : w
            ),
        })),

    updateWindowSize: (id, width, height) =>
        set((state) => ({
            windows: state.windows.map((w) =>
                w.id === id ? { ...w, width, height } : w
            ),
        })),

    hydrateWindows: (windows, activeWindowId) =>
        set(() => ({
            windows: normalizeZ(windows, activeWindowId),
            activeWindowId,
        })),
}));
