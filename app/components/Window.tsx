"use client";

import { useEffect, useRef, useState } from "react";
import { Rnd } from "react-rnd";
import { motion } from "framer-motion";
import { useWindowStore, WindowState } from "../store/useWindowStore";
import { APPS, type AppId } from "../lib/apps";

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
        const t = setTimeout(() => setTransitioning(false), 350);
        return () => clearTimeout(t);
    }, [win.isMaximized]);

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
                    ? "left 0.3s ease-in-out, top 0.3s ease-in-out, width 0.3s ease-in-out, height 0.3s ease-in-out"
                    : undefined,
            }}
            enableResizing={!win.isMaximized && !minimized}
            disableDragging={win.isMaximized || minimized}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{
                    opacity: minimized ? 0 : 1,
                    scale: minimized ? 0.85 : 1,
                }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className={`flex flex-col w-full h-full border ${isActive
                    ? "border-[#FFE083]/60 shadow-lg"
                    : "border-gray-600 shadow-md"
                    } bg-[#1e2226] text-gray-200 overflow-hidden`}
            >
                {/* نوار عنوان — بدون cursor-move */}
                <div
                    className={`window-title-bar flex items-center justify-between px-2 py-1 select-none ${isActive ? "bg-[#3a4046]" : "bg-[#2d3436]"
                        }`}
                    style={{ cursor: "default" }}
                    onDoubleClick={() => maximizeWindow(win.id)}
                >
                    <div className="flex items-center gap-2">
                        {IconComp ? (
                            <IconComp size={14} />
                        ) : (
                            <span className="text-sm">{win.icon}</span>
                        )}
                        <span className="text-xs font-medium truncate">{win.title}</span>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => minimizeWindow(win.id)}
                            className="w-6 h-6 flex items-center justify-center rounded-sm hover:bg-gray-500/40 text-gray-300"
                            title="Minimize"
                        >
                            –
                        </button>
                        <button
                            onClick={() => maximizeWindow(win.id)}
                            className="w-6 h-6 flex items-center justify-center rounded-sm hover:bg-gray-500/40 text-gray-300"
                            title="Maximize"
                        >
                            □
                        </button>
                        <button
                            onClick={() => closeWindow(win.id)}
                            className="w-6 h-6 flex items-center justify-center rounded-sm hover:bg-red-500/80 text-gray-300 hover:text-white"
                            title="Close"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* محتوای پنجره */}
                <div className="flex-1 overflow-auto p-4 text-sm bg-[#1e2226]">
                    {win.content}
                </div>
            </motion.div>
        </Rnd>
    );
}