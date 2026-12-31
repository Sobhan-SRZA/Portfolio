"use client";

import {
    useSettingsStore,
    MIN_FONT_SIZE,
    MAX_FONT_SIZE,
    DEFAULT_FONT_SIZE,
    type ThemeMode,
} from "../../store/useSettingsStore";
import { APP_LIST } from "../../lib/apps";

const PRESETS = [
    { label: "S", size: 14 },
    { label: "M", size: 16 },
    { label: "L", size: 18 },
    { label: "XL", size: 20 },
    { label: "2XL", size: 22 },
];

const THEMES: { id: ThemeMode; title: string; desc: string }[] = [
    {
        id: "dark",
        title: "Dark",
        desc: "Deep ocean blue with cyan glow",
    },
    {
        id: "light",
        title: "Light",
        desc: "Soft sky white with turquoise accents",
    },
];

export function SettingsApp() {
    const fontSize = useSettingsStore((s) => s.fontSize);
    const setFontSize = useSettingsStore((s) => s.setFontSize);
    const resetSettings = useSettingsStore((s) => s.resetSettings);

    const theme = useSettingsStore((s) => s.theme);
    const setTheme = useSettingsStore((s) => s.setTheme);

    const pinnedApps = useSettingsStore((s) => s.pinnedApps);
    const pinApp = useSettingsStore((s) => s.pinApp);
    const unpinApp = useSettingsStore((s) => s.unpinApp);

    return (
        <div className="space-y-6 text-os-text pb-4">
            <div>
                <h2 className="text-xl font-semibold text-accent">Settings</h2>
                <p className="text-sm text-os-text-2 mt-1">
                    Customize appearance, typography and taskbar
                </p>
            </div>

            {/* Theme selection */}
            <section className="p-4 bg-os-card border border-os-border rounded-sm space-y-4">
                <div>
                    <h3 className="text-base font-semibold text-os-text">
                        Appearance & Theme
                    </h3>
                    <p className="text-xs text-os-muted mt-0.5">
                        Choose between Dark and Light SRZA OS themes
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {THEMES.map((t) => {
                        const active = theme === t.id;
                        return (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setTheme(t.id)}
                                className={`text-left p-3 rounded-md border transition-all ${active
                                        ? "border-accent bg-accent/10 shadow-[0_0_20px_var(--os-glow)]"
                                        : "border-os-border bg-os-card-2 hover:border-accent/60 hover:bg-accent/5"
                                    }`}
                            >
                                {/* Mini preview */}
                                <div
                                    className={`h-16 rounded-sm border mb-2.5 overflow-hidden relative ${t.id === "dark"
                                            ? "bg-[#07111d] border-[#1e3a5c]"
                                            : "bg-[#e0f2fe] border-[#bae6fd]"
                                        }`}
                                >
                                    <div
                                        className={`h-4 px-2 flex items-center gap-1 ${t.id === "dark"
                                                ? "bg-[#13263d]"
                                                : "bg-[#bae6fd]"
                                            }`}
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                                        <span className="w-1.5 h-1.5 rounded-full bg-accent-2" />
                                    </div>
                                    <div className="p-1.5 flex gap-1">
                                        <div
                                            className={`flex-1 h-7 rounded-sm ${t.id === "dark"
                                                    ? "bg-[#0f1f33]"
                                                    : "bg-white"
                                                }`}
                                        />
                                        <div
                                            className={`w-8 h-7 rounded-sm ${t.id === "dark"
                                                    ? "bg-[#12243a]"
                                                    : "bg-[#f0f9ff]"
                                                }`}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-sm font-semibold text-os-text">
                                            {t.title}
                                        </div>
                                        <div className="text-xs text-os-muted">
                                            {t.desc}
                                        </div>
                                    </div>
                                    <span
                                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${active
                                                ? "border-accent bg-accent"
                                                : "border-os-border-strong"
                                            }`}
                                    >
                                        {active && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-os-bg" />
                                        )}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Display / Font size */}
            <section className="p-4 bg-os-card border border-os-border rounded-sm space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-semibold text-os-text">
                            Display & Typography
                        </h3>
                        <p className="text-xs text-os-muted mt-0.5">
                            Scales the entire OS interface (rem-based)
                        </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-sm bg-accent/15 border border-accent/40 text-sm font-mono text-accent">
                        {fontSize}px
                    </span>
                </div>

                <input
                    type="range"
                    min={MIN_FONT_SIZE}
                    max={MAX_FONT_SIZE}
                    step={1}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-[var(--accent)] cursor-pointer"
                    aria-label="Font size"
                />

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setFontSize(fontSize - 1)}
                        disabled={fontSize <= MIN_FONT_SIZE}
                        className="flex-1 h-9 rounded-sm bg-os-card-2 hover:bg-accent/15 disabled:opacity-40 text-base text-os-text transition-colors"
                    >
                        A-
                    </button>
                    <button
                        type="button"
                        onClick={() => setFontSize(fontSize + 1)}
                        disabled={fontSize >= MAX_FONT_SIZE}
                        className="flex-1 h-9 rounded-sm bg-os-card-2 hover:bg-accent/15 disabled:opacity-40 text-base text-os-text transition-colors"
                    >
                        A+
                    </button>
                </div>

                <div className="grid grid-cols-5 gap-2">
                    {PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            type="button"
                            onClick={() => setFontSize(preset.size)}
                            className={`h-9 rounded-sm text-sm font-medium transition-colors ${fontSize === preset.size
                                    ? "bg-accent/20 text-accent border border-accent/50"
                                    : "bg-os-card-2 text-os-muted hover:bg-accent/10 hover:text-os-text"
                                }`}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                    <button
                        type="button"
                        onClick={resetSettings}
                        disabled={fontSize === DEFAULT_FONT_SIZE}
                        className="text-xs text-os-text-2 hover:text-accent underline disabled:opacity-40 disabled:no-underline transition-colors"
                    >
                        Reset to default ({DEFAULT_FONT_SIZE}px)
                    </button>
                </div>

                <div className="p-3 rounded-sm bg-os-window border border-os-border">
                    <div className="text-xs text-os-muted mb-1">Preview</div>
                    <div className="text-sm text-os-text">
                        The quick brown fox jumps over the lazy dog.
                    </div>
                    <div className="text-xs text-os-text-2 mt-1">
                        Secondary text · 0123456789 · SRZA OS
                    </div>
                </div>
            </section>

            {/* Taskbar pinned apps */}
            <section className="p-4 bg-os-card border border-os-border rounded-sm space-y-3">
                <div>
                    <h3 className="text-base font-semibold text-os-text">
                        Taskbar Pinned Apps
                    </h3>
                    <p className="text-xs text-os-muted mt-0.5">
                        Apps pinned to the taskbar stay visible even when closed.
                        Right-click any taskbar item to pin/unpin or close it.
                    </p>
                </div>

                <div className="grid gap-2">
                    {APP_LIST.map((app) => {
                        const isPinned = pinnedApps.includes(app.id);
                        return (
                            <div
                                key={app.id}
                                className="flex items-center justify-between gap-3 p-2.5 rounded-sm bg-os-window border border-os-border"
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <app.Icon size={20} className="shrink-0" />
                                    <span className="text-sm text-os-text truncate">
                                        {app.title}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        isPinned
                                            ? unpinApp(app.id)
                                            : pinApp(app.id)
                                    }
                                    className={`px-3 py-1.5 text-xs rounded-sm shrink-0 transition-colors ${isPinned
                                            ? "bg-accent/20 text-accent border border-accent/40 hover:bg-accent/30"
                                            : "bg-os-card-2 text-os-text-2 border border-os-border hover:bg-accent/10"
                                        }`}
                                >
                                    {isPinned ? "Unpin" : "Pin"}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}