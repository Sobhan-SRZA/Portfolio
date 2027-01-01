import { create } from "zustand";
import { STORAGE_KEYS, loadJSON, saveJSON } from "../lib/storage";
import type { AppId } from "../lib/apps";

export const MIN_FONT_SIZE = 13;
export const MAX_FONT_SIZE = 22;
export const DEFAULT_FONT_SIZE = 16;

export type ThemeMode = "dark" | "light";

// Settings هم می‌تواند در تسکبار پین باشد
export const DEFAULT_PINNED_APPS: AppId[] = [
    "settings",
    "about",
    "projects",
    "terminal",
    "files",
];

interface SettingsData {
    fontSize?: number;
    pinnedApps?: string[];
    theme?: ThemeMode;
}

interface SettingsStore {
    fontSize: number;
    pinnedApps: AppId[];
    theme: ThemeMode;
    hydrated: boolean;
    setFontSize: (size: number) => void;
    setTheme: (theme: ThemeMode) => void;
    toggleTheme: () => void;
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

function applyTheme(theme: ThemeMode) {
    if (typeof document !== "undefined") {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;
    }
}

function clamp(size: number): number {
    return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)));
}

function sanitizePinned(apps: string[]): AppId[] {
    return Array.from(new Set(apps)) as AppId[];
}

function persist(
    fontSize: number,
    pinnedApps: AppId[],
    theme: ThemeMode
) {
    saveJSON(STORAGE_KEYS.SETTINGS, { fontSize, pinnedApps, theme });
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
    fontSize: DEFAULT_FONT_SIZE,
    pinnedApps: DEFAULT_PINNED_APPS,
    theme: "dark",
    hydrated: false,

    setFontSize: (size) => {
        const next = clamp(size);
        applyFontSize(next);
        persist(next, get().pinnedApps, get().theme);
        set({ fontSize: next });
    },

    setTheme: (theme) => {
        applyTheme(theme);
        persist(get().fontSize, get().pinnedApps, theme);
        set({ theme });
    },

    toggleTheme: () => {
        const next: ThemeMode = get().theme === "dark" ? "light" : "dark";
        get().setTheme(next);
    },

    resetSettings: () => {
        applyFontSize(DEFAULT_FONT_SIZE);
        persist(DEFAULT_FONT_SIZE, get().pinnedApps, get().theme);
        set({ fontSize: DEFAULT_FONT_SIZE });
    },

    pinApp: (id) => {
        const current = get().pinnedApps;
        if (current.includes(id)) return;
        const next = [...current, id];
        persist(get().fontSize, next, get().theme);
        set({ pinnedApps: next });
    },

    unpinApp: (id) => {
        const next = get().pinnedApps.filter((x) => x !== id);
        persist(get().fontSize, next, get().theme);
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

        const theme: ThemeMode =
            saved.theme === "light" || saved.theme === "dark"
                ? saved.theme
                : "dark";

        applyFontSize(size);
        applyTheme(theme);
        set({ fontSize: size, pinnedApps: pinned, theme, hydrated: true });
    },
}));
