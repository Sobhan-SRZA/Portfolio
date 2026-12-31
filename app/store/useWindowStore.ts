import { create } from "zustand";
import React from "react";
import { AppId, SourceRect } from "../lib/apps";

export interface WindowState {
    id: AppId;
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
    hydrateWindows: (windows: WindowState[], activeWindowId: string | null) => void; // ← جدید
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
        const maxZ = Math.max(...get().windows.map((w) => w.zIndex), 0);
        const win: WindowState = {
            ...newWin,
            isMinimized: false,
            isMaximized: false,
            zIndex: maxZ + 1,
        };
        set((state) => ({
            windows: [...state.windows, win],
            activeWindowId: newWin.id,
        }));
    },

    closeWindow: (id) =>
        set((state) => ({
            windows: state.windows.filter((w) => w.id !== id),
            activeWindowId: state.activeWindowId === id ? null : state.activeWindowId,
        })),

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
        const maxZ = Math.max(...get().windows.map((w) => w.zIndex), 0);
        set((state) => ({
            windows: state.windows.map((w) =>
                w.id === id ? { ...w, zIndex: maxZ + 1, isMinimized: false } : w
            ),
            activeWindowId: id,
        }));
    },

    updateWindowPosition: (id, x, y) =>
        set((state) => ({
            windows: state.windows.map((w) => (w.id === id ? { ...w, x, y } : w)),
        })),

    updateWindowSize: (id, width, height) =>
        set((state) => ({
            windows: state.windows.map((w) =>
                w.id === id ? { ...w, width, height } : w
            ),
        })),

    hydrateWindows: (windows, activeWindowId) => set({ windows, activeWindowId }),
}));