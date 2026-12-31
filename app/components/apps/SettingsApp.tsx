"use client";

import {
    useSettingsStore,
    MIN_FONT_SIZE,
    MAX_FONT_SIZE,
    DEFAULT_FONT_SIZE,
} from "../../store/useSettingsStore";
import { APP_LIST } from "../../lib/apps";

const PRESETS = [
    { label: "S", size: 14 },
    { label: "M", size: 16 },
    { label: "L", size: 18 },
    { label: "XL", size: 20 },
    { label: "2XL", size: 22 },
];

export function SettingsApp() {
    const fontSize = useSettingsStore((s) => s.fontSize);
    const setFontSize = useSettingsStore((s) => s.setFontSize);
    const resetSettings = useSettingsStore((s) => s.resetSettings);
    const pinnedApps = useSettingsStore((s) => s.pinnedApps);
    const pinApp = useSettingsStore((s) => s.pinApp);
    const unpinApp = useSettingsStore((s) => s.unpinApp);

    return (
        <div className="space-y-6 text-gray-200 pb-4">
            <div>
                <h2 className="text-xl font-semibold text-[#FFE083]">Settings</h2>
                <p className="text-sm text-gray-400 mt-1">
                    Customize system appearance and taskbar
                </p>
            </div>

            {/* Display / Font size */}
            <section className="p-4 bg-[#252b30] border border-gray-700/60 rounded-sm space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-semibold text-gray-100">
                            Display & Typography
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Scales the entire OS interface (rem-based)
                        </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-sm bg-[#FFE083]/15 border border-[#FFE083]/40 text-sm font-mono text-[#FFE083]">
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
                    className="w-full accent-[#FFE083] cursor-pointer"
                    aria-label="Font size"
                />

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setFontSize(fontSize - 1)}
                        disabled={fontSize <= MIN_FONT_SIZE}
                        className="flex-1 h-9 rounded-sm bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-base text-gray-200 transition-colors"
                    >
                        A-
                    </button>
                    <button
                        onClick={() => setFontSize(fontSize + 1)}
                        disabled={fontSize >= MAX_FONT_SIZE}
                        className="flex-1 h-9 rounded-sm bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-base text-gray-200 transition-colors"
                    >
                        A+
                    </button>
                </div>

                <div className="grid grid-cols-5 gap-2">
                    {PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            onClick={() => setFontSize(preset.size)}
                            className={`h-9 rounded-sm text-sm font-medium transition-colors ${fontSize === preset.size
                                ? "bg-[#FFE083]/20 text-[#FFE083] border border-[#FFE083]/50"
                                : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
                                }`}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                    <button
                        onClick={resetSettings}
                        disabled={fontSize === DEFAULT_FONT_SIZE}
                        className="text-xs text-gray-400 hover:text-gray-200 underline disabled:opacity-40 disabled:no-underline transition-colors"
                    >
                        Reset to default ({DEFAULT_FONT_SIZE}px)
                    </button>
                </div>

                {/* Live preview */}
                <div className="p-3 rounded-sm bg-[#1e2226] border border-gray-700/60">
                    <div className="text-xs text-gray-500 mb-1">Preview</div>
                    <div className="text-sm text-gray-200">
                        The quick brown fox jumps over the lazy dog.
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                        Secondary text · 0123456789 · SRZA OS
                    </div>
                </div>
            </section>

            {/* Taskbar pinned apps */}
            <section className="p-4 bg-[#252b30] border border-gray-700/60 rounded-sm space-y-3">
                <div>
                    <h3 className="text-base font-semibold text-gray-100">
                        Taskbar Pinned Apps
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Apps pinned to the taskbar stay visible even when closed.
                        You can also right-click any taskbar item to pin/unpin.
                    </p>
                </div>

                <div className="grid gap-2">
                    {APP_LIST.filter((app) => app.id !== "settings").map((app) => {
                        const isPinned = pinnedApps.includes(app.id);
                        return (
                            <div
                                key={app.id}
                                className="flex items-center justify-between gap-3 p-2.5 rounded-sm bg-[#1e2226] border border-gray-700/50"
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <app.Icon size={20} className="shrink-0" />
                                    <span className="text-sm text-gray-200 truncate">
                                        {app.title}
                                    </span>
                                </div>
                                <button
                                    onClick={() =>
                                        isPinned
                                            ? unpinApp(app.id)
                                            : pinApp(app.id)
                                    }
                                    className={`px-3 py-1.5 text-xs rounded-sm shrink-0 transition-colors ${isPinned
                                        ? "bg-[#FFE083]/20 text-[#FFE083] border border-[#FFE083]/40 hover:bg-[#FFE083]/30"
                                        : "bg-gray-800 text-gray-300 border border-gray-700 hover:bg-gray-700"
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