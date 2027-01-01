export const STORAGE_KEYS = {
    DESKTOP_POSITIONS: "srza-os:desktop-positions",
    WINDOWS: "srza-os:windows",
    SETTINGS: "srza-os:settings",
} as const;

export function loadJSON<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback;
    }
}

export function saveJSON(key: string, value: unknown): void {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // ignore quota errors
    }
}
