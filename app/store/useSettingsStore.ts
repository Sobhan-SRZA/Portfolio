import { create } from "zustand";
import { STORAGE_KEYS, loadJSON, saveJSON } from "../lib/storage";
import type { AppId } from "../lib/apps";

export const MIN_FONT_SIZE = 13;
export const MAX_FONT_SIZE = 22;
export const DEFAULT_FONT_SIZE = 16;

// Settings فقط در منوی استارت است — پیش‌فرض در تسکبار پین نمی‌شود
export const DEFAULT_PINNED_APPS: AppId[] = [
    "about",
    "projects",
    "terminal",
    "files",
];

interface SettingsData {
    fontSize?: number;
    pinnedApps?: string[];
}

interface SettingsStore {
    fontSize: number;
    pinnedApps: AppId[];
    hydrated: boolean;
    setFontSize: (size: number) => void;
    resetSettings: () => void;
    pinApp: (id: AppId) => void;
    unpinApp: (id: AppId) => void;
    hydrate: () => void;
}

function applyFontSize(size: number) {
    if (typeof document !== "undefined") {
        document.documentElement.style.fontSize = `${size}px`;
    }
}

function clamp(size: number): number {
    return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)));
}

function sanitizePinned(apps: string[]): AppId[] {
    return Array.from(new Set(apps)).filter((id) => id !== "settings") as AppId[];
}

function persist(fontSize: number, pinnedApps: AppId[]) {
    saveJSON(STORAGE_KEYS.SETTINGS, { fontSize, pinnedApps });
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
    fontSize: DEFAULT_FONT_SIZE,
    pinnedApps: DEFAULT_PINNED_APPS,
    hydrated: false,

    setFontSize: (size) => {
        const next = clamp(size);
        applyFontSize(next);
        persist(next, get().pinnedApps);
        set({ fontSize: next });
    },

    resetSettings: () => {
        applyFontSize(DEFAULT_FONT_SIZE);
        persist(DEFAULT_FONT_SIZE, get().pinnedApps);
        set({ fontSize: DEFAULT_FONT_SIZE });
    },

    pinApp: (id) => {
        if (id === "settings") return;
        const current = get().pinnedApps;
        if (current.includes(id)) return;
        const next = [...current, id];
        persist(get().fontSize, next);
        set({ pinnedApps: next });
    },

    unpinApp: (id) => {
        const next = get().pinnedApps.filter((x) => x !== id);
        persist(get().fontSize, next);
        set({ pinnedApps: next });
    },

    hydrate: () => {
        if (get().hydrated) return;
        const saved = loadJSON<SettingsData>(STORAGE_KEYS.SETTINGS, {});
        const size =
            typeof saved.fontSize === "number"
                ? clamp(saved.fontSize)
                : DEFAULT_FONT_SIZE;
        const pinned = Array.isArray(saved.pinnedApps)
            ? sanitizePinned(saved.pinnedApps)
            : DEFAULT_PINNED_APPS;
        applyFontSize(size);
        set({ fontSize: size, pinnedApps: pinned, hydrated: true });
    },
}));