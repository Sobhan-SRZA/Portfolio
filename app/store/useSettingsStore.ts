import { create } from "zustand";
import { STORAGE_KEYS, loadJSON, saveJSON } from "../lib/storage";

export const MIN_FONT_SIZE = 13;
export const MAX_FONT_SIZE = 22;
export const DEFAULT_FONT_SIZE = 16;

interface SettingsData {
    fontSize: number;
}

interface SettingsStore {
    fontSize: number;
    hydrated: boolean;
    setFontSize: (size: number) => void;
    resetSettings: () => void;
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

export const useSettingsStore = create<SettingsStore>((set, get) => ({
    fontSize: DEFAULT_FONT_SIZE,
    hydrated: false,

    setFontSize: (size) => {
        const next = clamp(size);
        applyFontSize(next);
        saveJSON(STORAGE_KEYS.SETTINGS, { fontSize: next });
        set({ fontSize: next });
    },

    resetSettings: () => {
        applyFontSize(DEFAULT_FONT_SIZE);
        saveJSON(STORAGE_KEYS.SETTINGS, { fontSize: DEFAULT_FONT_SIZE });
        set({ fontSize: DEFAULT_FONT_SIZE });
    },

    hydrate: () => {
        if (get().hydrated) return;
        const saved = loadJSON<Partial<SettingsData>>(STORAGE_KEYS.SETTINGS, {});
        const size = typeof saved.fontSize === "number" ? clamp(saved.fontSize) : DEFAULT_FONT_SIZE;
        applyFontSize(size);
        set({ fontSize: size, hydrated: true });
    },
}));