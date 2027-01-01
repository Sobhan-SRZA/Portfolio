"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Rnd } from "react-rnd";
import { motion } from "framer-motion";
import { useWindowStore, WindowState } from "../store/useWindowStore";
import { APPS, type AppId } from "../lib/apps";
import { OsGlass } from "./OsGlass";

interface WindowProps {
    window: WindowState;
}

export function Window({ window: win }: WindowProps) {
    const closeWindow = useWindowStore((s) => s.closeWindow);
    const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
    const maximizeWindow = useWindowStore((s) => s.maximizeWindow);
    const focusWindow = useWindowStore((s) => s.focusWindow);
    const updateWindowPosition = useWindowStore((s) => s.updateWindowPosition);
    const updateWindowSize = useWindowStore((s) => s.updateWindowSize);
    const isActive = useWindowStore((s) => s.activeWindowId === win.id);

    const minimized = win.isMinimized;
    const app = APPS[win.id as AppId];
    const IconComp = app?.Icon;

    const [transitioning, setTransitioning] = useState(false);
    const isFirstToggle = useRef(true);
    useEffect(() => {
        if (isFirstToggle.current) {
            isFirstToggle.current = false;
            return;
        }
        setTransitioning(true);
        const t = setTimeout(() => setTransitioning(false), 240);
        return () => clearTimeout(t);
    }, [win.isMaximized]);

    const [minimizeTarget, setMinimizeTarget] = useState<{ dx: number; dy: number } | null>(null);
    const prevMinimizedRef = useRef(false);

    useLayoutEffect(() => {
        const wasMinimized = prevMinimizedRef.current;
        prevMinimizedRef.current = minimized;
        if (!minimized || wasMinimized) return;

        let actualX = win.x, actualY = win.y;
        let actualW = win.width, actualH = win.height;
        if (win.isMaximized && typeof window !== "undefined") {
            const taskbarEl = document.querySelector(
                "[data-taskbar]"
            ) as HTMLElement | null;
            const taskbarH = taskbarEl?.getBoundingClientRect().height ?? 48;
            actualX = 0;
            actualY = 0;
            actualW = window.innerWidth;
            actualH = window.innerHeight - taskbarH;
        }

        const winCenterX = actualX + actualW / 2;
        const winCenterY = actualY + actualH / 2;

        const btn = document.querySelector(
            `[data-taskbar-button="${win.id}"]`
        ) as HTMLElement | null;
        if (btn) {
            const rect = btn.getBoundingClientRect();
            setMinimizeTarget({
                dx: rect.left + rect.width / 2 - winCenterX,
                dy: rect.top + rect.height / 2 - winCenterY,
            });
        } else {
            setMinimizeTarget({ dx: 0, dy: 200 });
        }
    }, [minimized, win.id, win.x, win.y, win.width, win.height, win.isMaximized]);

    const openingAnim = (() => {
        if (!win.sourceRect) {
            return { x: 0, y: 0, scale: 0.96 };
        }
        const sr = win.sourceRect;
        const winCenterX = win.x + win.width / 2;
        const winCenterY = win.y + win.height / 2;
        const srcCenterX = sr.x + sr.width / 2;
        const srcCenterY = sr.y + sr.height / 2;
        return {
            x: srcCenterX - winCenterX,
            y: srcCenterY - winCenterY,
            scale: Math.min(sr.width / win.width, sr.height / win.height, 0.3),
        };
    })();

    return (
        <Rnd
            position={win.isMaximized ? { x: 0, y: 0 } : { x: win.x, y: win.y }}
            size={
                win.isMaximized
                    ? { width: "100%", height: "100%" }
                    : { width: win.width, height: win.height }
            }
            minWidth={320}
            minHeight={200}
            bounds="parent"
            dragHandleClassName="window-title-bar"
            onDragStop={(_e, d) => updateWindowPosition(win.id, d.x, d.y)}
            onResizeStop={(_e, _dir, ref, _delta, position) => {
                updateWindowSize(win.id, ref.offsetWidth, ref.offsetHeight);
                updateWindowPosition(win.id, position.x, position.y);
            }}
            onMouseDown={() => focusWindow(win.id)}
            style={{
                zIndex: 20 + win.zIndex,
                pointerEvents: minimized ? "none" : "auto",
                cursor: "default",
                transition: transitioning
                    ? "left 0.2s ease-out, top 0.2s ease-out, width 0.2s ease-out, height 0.2s ease-out"
                    : undefined,
            }}
            enableResizing={!win.isMaximized && !minimized}
            disableDragging={win.isMaximized || minimized}
        >
            <motion.div
                initial={{
                    opacity: 0,
                    x: openingAnim.x,
                    y: openingAnim.y,
                    scale: openingAnim.scale,
                }}
                animate={{
                    opacity: minimized ? 0 : 1,
                    x: minimized && minimizeTarget ? minimizeTarget.dx : 0,
                    y: minimized && minimizeTarget ? minimizeTarget.dy : 0,
                    scale: minimized ? 0.12 : 1,
                }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className={`flex flex-col w-full h-full border ${isActive
                    ? "border-accent/60 shadow-[0_0_24px_var(--os-glow)]"
                    : "border-os-border shadow-lg"
                    } text-os-text overflow-hidden rounded-sm bg-os-window/90`}
            >
                <OsGlass
                    variant="window"
                    borderRadius={6}
                    className="flex flex-col w-full h-full overflow-hidden rounded-sm"
                >
                    <div
                        className={`window-title-bar flex items-center justify-between px-2.5 py-1.5 select-none ${isActive
                            ? "bg-os-title-active/80 border-b border-accent/30"
                            : "bg-os-title/80 border-b border-os-border"
                            }`}
                        style={{ cursor: "default" }}
                        onDoubleClick={() => maximizeWindow(win.id)}
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            {IconComp ? (
                                <IconComp size={16} />
                            ) : (
                                <span className="text-xs">{win.icon}</span>
                            )}
                            <span className="text-sm font-medium truncate text-os-text">
                                {win.title}
                            </span>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => minimizeWindow(win.id)}
                                className="w-6 h-6 flex items-center justify-center rounded-sm hover:bg-accent/20 text-os-text-2 hover:text-accent transition-colors duration-100"
                                title="Minimize"
                            >
                                –
                            </button>
                            <button
                                onClick={() => maximizeWindow(win.id)}
                                className="w-6 h-6 flex items-center justify-center rounded-sm hover:bg-accent/20 text-os-text-2 hover:text-accent transition-colors duration-100"
                                title="Maximize"
                            >
                                □
                            </button>
                            <button
                                onClick={() => closeWindow(win.id)}
                                className="w-6 h-6 flex items-center justify-center rounded-sm hover:bg-danger hover:text-os-text text-os-text-2 transition-colors duration-100"
                                title="Close"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto p-5 text-base text-os-text">
                        {win.content}
                    </div>
                </OsGlass>
            </motion.div>
        </Rnd>
    );
}