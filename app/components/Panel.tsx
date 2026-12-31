"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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

    useEffect(() => {
        if (!contextMenu) return;

        const onDocPointerDown = (e: PointerEvent) => {
            const target = e.target;
            if (
                target instanceof Element &&
                target.closest("[data-taskbar-context-menu]")
            ) {
                return;
            }
            setContextMenu(null);
        };

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setContextMenu(null);
        };

        document.addEventListener("pointerdown", onDocPointerDown, true);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onDocPointerDown, true);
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

        const menuW = 200;
        const menuH = isOpen ? 112 : 52;
        const x = Math.min(e.clientX, window.innerWidth - menuW - 8);
        const y =
            e.clientY + menuH > window.innerHeight
                ? Math.max(8, e.clientY - menuH - 8)
                : e.clientY;

        setContextMenu({ x, y, appId, isOpen, isPinned });
    };

    // حالا Settings هم در تسکبار نمایش داده می‌شود
    const pinnedSet = new Set(pinnedApps);
    const openWinMap = new Map(windows.map((w) => [w.id, w]));

    const renderWindowButton = (win: WindowState, isPinned: boolean) => {
        const isActive = activeWindowId === win.id && !win.isMinimized;
        const isMinimized = win.isMinimized;
        const app = APPS[win.id as AppId];
        const IconComp = app?.Icon;

        return (
            <motion.button
                key={win.id}
                layout
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                whileHover={{
                    y: -2,
                    scale: 1.03,
                    transition: { type: "spring", stiffness: 400, damping: 25 },
                }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                data-taskbar-button={win.id}
                onClick={() => {
                    if (isMinimized) focusWindow(win.id);
                    else if (isActive) minimizeWindow(win.id);
                    else focusWindow(win.id);
                }}
                onContextMenu={(e) => openContextMenu(e, win.id, true, isPinned)}
                title={win.title}
                className={`relative flex items-center gap-2 px-2.5 h-9 rounded-sm text-sm max-w-[170px] shrink-0 transition-all duration-200 ${
                    isActive
                        ? "bg-accent/25 text-accent border border-accent/60 shadow-[0_0_16px_var(--os-glow)]"
                        : isMinimized
                        ? "bg-os-card-2/80 text-os-muted border border-os-border/80 hover:text-os-text-2 hover:border-accent/40"
                        : "bg-os-card text-os-text-2 border border-os-border hover:bg-accent/10 hover:text-os-text hover:border-accent/50"
                }`}
            >
                {IconComp ? (
                    <IconComp size={18} />
                ) : (
                    <span className="shrink-0">{win.icon}</span>
                )}
                <span className="truncate">{win.title}</span>

                {/* Animated running indicator */}
                <AnimatePresence>
                    {(isActive || isMinimized) && (
                        <motion.span
                            layoutId={`taskbar-indicator-${win.id}`}
                            initial={{ opacity: 0, scaleX: 0 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            exit={{ opacity: 0, scaleX: 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            className={`absolute -bottom-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-t ${
                                isActive
                                    ? "bg-gradient-to-r from-accent to-accent-2"
                                    : "bg-os-muted"
                            }`}
                        />
                    )}
                </AnimatePresence>
            </motion.button>
        );
    };

    return (
        <>
            <div
                data-taskbar
                className="absolute bottom-0 left-0 right-0 h-12 bg-os-panel/95 border-t border-os-border/80 flex items-center gap-2 px-2 z-[100] backdrop-blur-md overflow-hidden transition-colors duration-200"
            >
                <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    data-start-menu-trigger
                    onClick={() => setStartOpen(!isStartOpen)}
                    className="flex items-center gap-2 px-3 h-9 rounded-sm bg-accent/10 hover:bg-accent/20 text-accent border border-accent/30 text-sm font-medium transition-colors shrink-0"
                >
                    <MenuIcon size={18} />
                    <span className="hidden sm:inline">Menu</span>
                </motion.button>

                <div className="w-px h-6 bg-os-border shrink-0" />

                <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto overflow-y-hidden no-scrollbar py-1">
                    <AnimatePresence initial={false}>
                        {pinnedApps.map((appId) => {
                            const app = APPS[appId as AppId];
                            if (!app) return null;
                            const win = openWinMap.get(appId);
                            if (win) return renderWindowButton(win, true);

                            return (
                                <motion.button
                                    key={`pin-${appId}`}
                                    layout
                                    initial={{ opacity: 0, scale: 0.8, y: 6 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.8, y: 6 }}
                                    whileHover={{
                                        y: -3,
                                        scale: 1.08,
                                        boxShadow: "0 0 16px var(--os-glow)",
                                    }}
                                    whileTap={{ scale: 0.94 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 450,
                                        damping: 26,
                                    }}
                                    onClick={() => openWindow(appToWindowState(app))}
                                    onContextMenu={(e) =>
                                        openContextMenu(e, appId, false, true)
                                    }
                                    title={app.title}
                                    className="w-9 h-9 flex items-center justify-center rounded-sm bg-os-card/60 hover:bg-accent/15 border border-transparent hover:border-accent/50 transition-colors shrink-0"
                                >
                                    <app.Icon size={19} />
                                </motion.button>
                            );
                        })}

                        {windows
                            .filter((w) => !pinnedSet.has(w.id as AppId))
                            .map((win) => renderWindowButton(win, false))}
                    </AnimatePresence>
                </div>

                <div className="flex items-center gap-2.5 text-os-text-2 text-sm shrink-0">
                    <VolumeIcon size={16} />
                    <NetworkIcon size={16} />
                    <span className="font-mono text-xs sm:text-sm tabular-nums">
                        {currentTime ?? "--:--"}
                    </span>
                </div>
            </div>

            {contextMenu && (
                <div
                    data-taskbar-context-menu
                    style={{ left: contextMenu.x, top: contextMenu.y }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="fixed z-[300] min-w-[190px] bg-os-menu border border-os-border-strong rounded-md shadow-2xl py-1 text-sm text-os-text"
                >
                    <button
                        type="button"
                        onClick={() => {
                            const id = contextMenu.appId as AppId;
                            if (contextMenu.isPinned) unpinApp(id);
                            else pinApp(id);
                            setContextMenu(null);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-accent/15 flex items-center gap-2 transition-colors"
                    >
                        <PinIcon size={15} className="shrink-0 text-accent" />
                        <span>
                            {contextMenu.isPinned
                                ? "Unpin from taskbar"
                                : "Pin to taskbar"}
                        </span>
                    </button>

                    {contextMenu.isOpen && (
                        <>
                            <div className="my-1 border-t border-os-border" />
                            <button
                                type="button"
                                onClick={() => {
                                    closeWindow(contextMenu.appId);
                                    setContextMenu(null);
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-red-500/20 text-red-400 hover:text-red-300 flex items-center gap-2 transition-colors"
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