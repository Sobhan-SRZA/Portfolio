"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useWindowStore, type WindowState } from "../store/useWindowStore";
import { useSettingsStore } from "../store/useSettingsStore";
import { StartMenu } from "./StartMenu";
import { PowerDialog } from "./PowerDialog";
import { MenuIcon, VolumeIcon, NetworkIcon, PinIcon } from "./icons/OSIcons";
import { APPS, appToWindowState, type AppId } from "../lib/apps";

interface ContextMenuState {
    x: number;
    y: number;
    appId: string;
    isOpen: boolean;
    isPinned: boolean;
}

export function Panel() {
    const [isStartOpen, setStartOpen] = useState(false);
    const [showPowerDialog, setShowPowerDialog] = useState(false);
    const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

    const windows = useWindowStore((s) => s.windows);
    const activeWindowId = useWindowStore((s) => s.activeWindowId);
    const focusWindow = useWindowStore((s) => s.focusWindow);
    const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
    const closeWindow = useWindowStore((s) => s.closeWindow);
    const openWindow = useWindowStore((s) => s.openWindow);

    const pinnedApps = useSettingsStore((s) => s.pinnedApps);
    const pinApp = useSettingsStore((s) => s.pinApp);
    const unpinApp = useSettingsStore((s) => s.unpinApp);

    const [currentTime, setCurrentTime] = useState<string | null>(null);

    useEffect(() => {
        const updateTime = () => {
            setCurrentTime(
                new Date().toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                })
            );
        };
        updateTime();
        const interval = setInterval(updateTime, 30000);
        return () => clearInterval(interval);
    }, []);

    // Close context menu on outside click / Escape
    useEffect(() => {
        if (!contextMenu) return;
        const close = () => setContextMenu(null);
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
        };
        document.addEventListener("pointerdown", close);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", close);
            document.removeEventListener("keydown", onKey);
        };
    }, [contextMenu]);

    const openContextMenu = (
        e: React.MouseEvent,
        appId: string,
        isOpen: boolean,
        isPinned: boolean
    ) => {
        e.preventDefault();
        e.stopPropagation();
        const menuW = 190;
        const menuH = isOpen ? 110 : 56;
        const x = Math.min(e.clientX, window.innerWidth - menuW - 8);
        const y =
            e.clientY + menuH > window.innerHeight
                ? e.clientY - menuH - 8
                : e.clientY;
        setContextMenu({ x, y, appId, isOpen, isPinned });
    };

    const pinnedSet = new Set(pinnedApps);
    const openWinMap = new Map(windows.map((w) => [w.id, w]));

    const renderWindowButton = (win: WindowState, isPinned: boolean) => {
        const isActive = activeWindowId === win.id && !win.isMinimized;
        const isMinimized = win.isMinimized;
        const app = APPS[win.id as AppId];
        const IconComp = app?.Icon;

        return (
            <button
                key={win.id}
                data-taskbar-button={win.id}
                onClick={() => {
                    if (isMinimized) focusWindow(win.id);
                    else if (isActive) minimizeWindow(win.id);
                    else focusWindow(win.id);
                }}
                onContextMenu={(e) =>
                    openContextMenu(e, win.id, true, isPinned)
                }
                title={win.title}
                className={`relative flex items-center gap-2 px-2.5 h-9 rounded-sm text-sm max-w-[170px] shrink-0 transition-colors ${isActive
                    ? "bg-[#FFE083]/25 text-[#FFE083] border border-[#FFE083]/50"
                    : isMinimized
                        ? "bg-gray-800/50 text-gray-500 border border-gray-700/40"
                        : "bg-gray-700/50 text-gray-300 border border-gray-700/60 hover:bg-gray-600/60"
                    }`}
            >
                {IconComp ? (
                    <IconComp size={18} />
                ) : (
                    <span className="shrink-0">{win.icon}</span>
                )}
                <span className="truncate">{win.title}</span>
                {(isActive || isMinimized) && (
                    <span
                        className={`absolute -bottom-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-t ${isActive ? "bg-[#FFE083]" : "bg-gray-500"
                            }`}
                    />
                )}
            </button>
        );
    };

    return (
        <>
            <div
                data-taskbar
                className="absolute bottom-0 left-0 right-0 h-12 bg-[#1a1d1f]/95 border-t border-gray-700/60 flex items-center gap-2 px-2 z-[60] backdrop-blur-sm overflow-hidden"
            >
                {/* Start button */}
                <button
                    data-start-menu-trigger
                    onClick={() => setStartOpen(!isStartOpen)}
                    className="flex items-center gap-2 px-3 h-9 rounded-sm bg-[#FFE083]/10 hover:bg-[#FFE083]/20 text-[#FFE083] text-sm font-medium transition-colors shrink-0"
                >
                    <MenuIcon size={18} />
                    <span className="hidden sm:inline">Menu</span>
                </button>

                <div className="w-px h-6 bg-gray-700 shrink-0" />

                {/* Pinned + running apps */}
                <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto overflow-y-hidden no-scrollbar">
                    {/* Pinned apps (if open, render full window button) */}
                    {pinnedApps.map((appId) => {
                        const app = APPS[appId as AppId];
                        if (!app) return null;
                        const win = openWinMap.get(appId);
                        if (win) return renderWindowButton(win, true);

                        return (
                            <button
                                key={`pin-${appId}`}
                                onClick={() =>
                                    openWindow(appToWindowState(app))
                                }
                                onContextMenu={(e) =>
                                    openContextMenu(e, appId, false, true)
                                }
                                title={app.title}
                                className="w-9 h-9 flex items-center justify-center rounded-sm hover:bg-white/10 transition-colors shrink-0"
                            >
                                <app.Icon size={18} />
                            </button>
                        );
                    })}

                    {/* Open windows that are not pinned */}
                    {windows
                        .filter((w) => !pinnedSet.has(w.id))
                        .map((win) => renderWindowButton(win, false))}
                </div>

                {/* System tray */}
                <div className="flex items-center gap-2.5 text-gray-300 text-sm shrink-0">
                    <VolumeIcon size={16} />
                    <NetworkIcon size={16} />
                    <span className="font-mono text-xs sm:text-sm tabular-nums">
                        {currentTime ?? "--:--"}
                    </span>
                </div>
            </div>

            {/* Taskbar context menu */}
            {contextMenu && (
                <div
                    style={{ left: contextMenu.x, top: contextMenu.y }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="fixed z-[80] min-w-[180px] bg-[#1e2226] border border-gray-600/60 rounded-md shadow-2xl py-1 text-sm text-gray-200"
                >
                    <button
                        onClick={() => {
                            const id = contextMenu.appId as AppId;
                            if (contextMenu.isPinned) unpinApp(id);
                            else pinApp(id);
                            setContextMenu(null);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-white/10 flex items-center gap-2 transition-colors"
                    >
                        <PinIcon size={15} className="shrink-0" />
                        <span>
                            {contextMenu.isPinned
                                ? "Unpin from taskbar"
                                : "Pin to taskbar"}
                        </span>
                    </button>

                    {contextMenu.isOpen && (
                        <>
                            <div className="my-1 border-t border-gray-700/60" />
                            <button
                                onClick={() => {
                                    closeWindow(contextMenu.appId);
                                    setContextMenu(null);
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-red-500/20 text-red-300 hover:text-red-200 flex items-center gap-2 transition-colors"
                            >
                                <span className="w-4 text-center">✕</span>
                                <span>Close window</span>
                            </button>
                        </>
                    )}
                </div>
            )}

            <AnimatePresence>
                {isStartOpen && (
                    <StartMenu
                        onClose={() => setStartOpen(false)}
                        onPower={() => {
                            setStartOpen(false);
                            setShowPowerDialog(true);
                        }}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showPowerDialog && (
                    <PowerDialog onCancel={() => setShowPowerDialog(false)} />
                )}
            </AnimatePresence>
        </>
    );
}