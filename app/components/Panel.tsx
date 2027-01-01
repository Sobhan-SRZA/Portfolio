"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import { useWindowStore, type WindowState } from "../store/useWindowStore";
import { useSettingsStore } from "../store/useSettingsStore";
import { StartMenu } from "./StartMenu";
import { PowerDialog } from "./PowerDialog";
import { OsGlass } from "./OsGlass";
import { VolumeIcon, NetworkIcon, PinIcon } from "./icons/OSIcons";
import { APPS, appToWindowState, type AppId, type AppConfig } from "../lib/apps";


interface ContextMenuState {
    x: number;
    y: number;
    appId: string;
    isOpen: boolean;
    isPinned: boolean;
}

interface TaskbarItem {
    appId: AppId;
    app: AppConfig;
    win?: WindowState;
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
    const theme = useSettingsStore((s) => s.theme);
    const logoSrc = theme === "light" ? "/logo-light.png" : "/logo-dark.png";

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

    // لیست یکپارچه و پایدار تسکبار
    const winMap = new Map(windows.map((w) => [w.id, w]));
    const pinnedSet = new Set(pinnedApps);

    const taskbarItems: TaskbarItem[] = [
        ...pinnedApps
            .map((appId) => {
                const app = APPS[appId as AppId];
                if (!app) return null;
                return {
                    appId: appId as AppId,
                    app,
                    win: winMap.get(appId),
                    isPinned: true,
                } as TaskbarItem;
            })
            .filter((x): x is TaskbarItem => x !== null),
        ...windows
            .filter((w) => !pinnedSet.has(w.id as AppId))
            .map((win) => {
                const app = APPS[win.id as AppId];
                if (!app) return null;
                return {
                    appId: win.id as AppId,
                    app,
                    win,
                    isPinned: false,
                } as TaskbarItem;
            })
            .filter((x): x is TaskbarItem => x !== null),
    ];

    return (
        <>
            <div
                data-taskbar
                className="absolute bottom-0 left-0 right-0 h-12 z-[100]"
            >
            <OsGlass
                variant="panel"
                borderRadius={0}
                className="h-full w-full border-t border-os-border flex items-center gap-2 px-2 overflow-hidden"
            >
                {/* Start button */}
                <button
                    type="button"
                    data-start-menu-trigger
                    onClick={() => setStartOpen(!isStartOpen)}
                    className="flex items-center gap-2 px-2.5 h-9 rounded-sm bg-accent/10 hover:bg-accent/20 border border-accent/30 transition-colors duration-150 shrink-0"
                    title="SRZA OS Menu"
                >
                    <Image
                        src={logoSrc}
                        alt="SRZA OS"
                        width={22}
                        height={22}
                        className="object-contain"
                        style={{ width: 22, height: 22 }}
                    />
                    <span className="hidden sm:inline text-sm font-medium text-accent">
                        Menu
                    </span>
                </button>

                <div className="w-px h-6 bg-os-border shrink-0" />

                {/* Taskbar items */}
                <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto overflow-y-hidden no-scrollbar">
                    {taskbarItems.map(({ appId, app, win, isPinned }) => {
                        const IconComp = app.Icon;
                        const isOpen = !!win;
                        const isMinimized = win?.isMinimized ?? false;
                        const isActive =
                            isOpen && activeWindowId === appId && !isMinimized;

                        // دکمه‌ی اپ بسته‌ی پین‌شده (فقط آیکون)
                        if (!isOpen) {
                            return (
                                <button
                                    key={appId}
                                    type="button"
                                    data-taskbar-button={appId}
                                    onClick={() => openWindow(appToWindowState(app))}
                                    onContextMenu={(e) =>
                                        openContextMenu(e, appId, false, isPinned)
                                    }
                                    title={app.title}
                                    className="w-9 h-9 flex items-center justify-center rounded-sm bg-os-card/60 hover:bg-accent/15 border border-transparent hover:border-accent/50 transition-colors duration-150 shrink-0"
                                >
                                    <IconComp size={19} />
                                </button>
                            );
                        }

                        // دکمه‌ی اپ باز (فعال / مینیمایز / غیرفعال)
                        return (
                            <button
                                key={appId}
                                type="button"
                                data-taskbar-button={appId}
                                onClick={() => {
                                    if (isMinimized) focusWindow(appId);
                                    else if (isActive) minimizeWindow(appId);
                                    else focusWindow(appId);
                                }}
                                onContextMenu={(e) =>
                                    openContextMenu(e, appId, true, isPinned)
                                }
                                title={app.title}
                                className={`relative flex items-center gap-2 px-2.5 h-9 rounded-sm text-sm max-w-[170px] shrink-0 border transition-colors duration-150 ${isActive
                                    ? "bg-accent/25 text-accent border-accent/60 shadow-[0_0_14px_var(--os-glow)]"
                                    : isMinimized
                                        ? "bg-os-card-2/80 text-os-muted border-os-border hover:text-os-text-2 hover:border-accent/40"
                                        : "bg-os-card text-os-text-2 border-os-border hover:bg-accent/10 hover:text-os-text hover:border-accent/50"
                                    }`}
                            >
                                <IconComp size={18} />
                                <span className="truncate">{app.title}</span>

                                {/* نشانگر باز/مینیمایز — فقط CSS */}
                                {(isActive || isMinimized) && (
                                    <span
                                        className={`absolute -bottom-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-t transition-colors duration-150 ${isActive
                                            ? "bg-gradient-to-r from-accent to-accent-2"
                                            : "bg-os-muted"
                                            }`}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* System tray */}
                <div className="flex items-center gap-2.5 text-os-text-2 text-sm shrink-0">
                    <VolumeIcon size={16} />
                    <NetworkIcon size={16} />
                    <span className="font-mono text-xs sm:text-sm tabular-nums">
                        {currentTime ?? "--:--"}
                    </span>
                </div>
            </OsGlass>
            </div>

            {/* Context menu */}
            {contextMenu && (
                <div
                    data-taskbar-context-menu
                    style={{ left: contextMenu.x, top: contextMenu.y }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="fixed z-[300] min-w-[190px]"
                >
                <OsGlass
                    variant="popup"
                    borderRadius={8}
                    className="min-w-[190px] border border-os-border-strong rounded-md py-1 text-sm text-os-text"
                >
                    <button
                        type="button"
                        onClick={() => {
                            const id = contextMenu.appId as AppId;
                            if (contextMenu.isPinned) unpinApp(id);
                            else pinApp(id);
                            setContextMenu(null);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-accent/15 flex items-center gap-2 transition-colors duration-100"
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
                                className="w-full px-3 py-2 text-left hover:bg-danger/20 text-danger-text flex items-center gap-2 transition-colors duration-100"
                            >
                                <span className="w-4 text-center">✕</span>
                                <span>Close window</span>
                            </button>
                        </>
                    )}
                </OsGlass>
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