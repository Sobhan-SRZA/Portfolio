// app/components/MobileQuickPanel.tsx
"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import { motion, type MotionValue } from "framer-motion";
import {
    Signal,
    Wifi,
    BatteryFull,
    Moon,
    Sun,
    Settings as SettingsIcon,
    Type,
    Power,
} from "lucide-react";
import { OsGlass } from "../OsGlass";
import { MIN_FONT_SIZE, MAX_FONT_SIZE } from "@/app/store/useSettingsStore";

interface MobileQuickPanelProps {
    open: boolean;
    onClose: () => void;
    sheetY: MotionValue<number>;
    backdropOpacity: MotionValue<number>;
    onPullPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
    onPullPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPullPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
    logoSrc: string;
    time: string | null;
    dateShort: string;
    theme: "dark" | "light";
    onToggleTheme: () => void;
    onOpenSettings: () => void;
    onPower: () => void;
    fontSize: number;
    setFontSize: (n: number) => void;
}

export function MobileQuickPanel({
    open,
    onClose,
    sheetY,
    backdropOpacity,
    onPullPointerDown,
    onPullPointerMove,
    onPullPointerUp,
    logoSrc,
    time,
    dateShort,
    theme,
    onToggleTheme,
    onOpenSettings,
    onPower,
    fontSize,
    setFontSize,
}: MobileQuickPanelProps) {
    if (!open) return null;

    return (
        <>
            <motion.div
                data-sheet
                className="absolute inset-0 z-[80] backdrop-blur-[2px]"
                style={{
                    opacity: backdropOpacity,
                    backgroundColor: "var(--os-overlay)",
                }}
                onClick={onClose}
            />
            <motion.div
                data-sheet
                className="absolute top-0 left-0 right-0 z-[90]"
                style={{
                    y: sheetY,
                    paddingTop: "env(safe-area-inset-top)",
                }}
            >
                <OsGlass
                    variant="menu"
                    borderRadius={30}
                    className="rounded-b-[30px] border-b border-os-border shadow-2xl overflow-hidden"
                >
                    <div
                        onPointerDown={onPullPointerDown}
                        onPointerMove={onPullPointerMove}
                        onPointerUp={onPullPointerUp}
                        onPointerCancel={onPullPointerUp}
                        className="touch-none select-none px-5 pt-2 pb-6"
                    >
                        <div className="flex justify-center mb-3">
                            <div className="w-10 h-1 rounded-full bg-os-muted/40" />
                        </div>
                        <div className="flex items-center justify-end gap-1.5 text-os-muted mb-3 px-1">
                            <Signal size={14} />
                            <Wifi size={14} />
                            <BatteryFull size={15} />
                        </div>
                        <div className="flex flex-col items-center mb-6">
                            <div className="w-14 h-14 rounded-full border border-accent/40 bg-accent/10 overflow-hidden p-2.5 flex items-center justify-center mb-3">
                                <Image
                                    src={logoSrc}
                                    alt="SRZA OS"
                                    width={36}
                                    height={36}
                                    className="object-contain w-full h-full"
                                />
                            </div>
                            <div className="text-sm font-semibold text-os-text mb-1">
                                SRZA{" "}
                                <span className="text-accent">OS</span>
                            </div>
                            <div className="text-3xl font-semibold tabular-nums tracking-tight text-os-text leading-none">
                                {time ?? "--:--"}
                            </div>
                            <div className="text-xs text-os-muted mt-1">
                                {dateShort}
                            </div>
                        </div>

                        <div className="flex items-center justify-center gap-8 mb-6">
                            <button
                                type="button"
                                aria-label="Toggle theme"
                                onClick={onToggleTheme}
                                className={`w-14 h-14 rounded-full flex items-center justify-center border active:scale-95 transition-transform ${theme === "dark"
                                        ? "bg-accent text-os-bg border-accent"
                                        : "bg-os-card border-os-border text-os-text"
                                    }`}
                            >
                                {theme === "dark" ? (
                                    <Moon size={22} />
                                ) : (
                                    <Sun size={22} />
                                )}
                            </button>
                            <button
                                type="button"
                                aria-label="Settings"
                                onClick={onOpenSettings}
                                className="w-14 h-14 rounded-full flex items-center justify-center border border-os-border bg-os-card text-os-text active:scale-95 transition-transform"
                            >
                                <SettingsIcon size={22} />
                            </button>
                            <button
                                type="button"
                                aria-label="Power off"
                                onClick={onPower}
                                className="w-14 h-14 rounded-full flex items-center justify-center border border-danger/40 bg-danger/15 text-danger-text active:scale-95 transition-transform"
                            >
                                <Power size={22} />
                            </button>
                        </div>

                        <div className="rounded-2xl border border-os-border bg-os-card/70 px-4 py-3">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2 text-os-text">
                                    <Type size={15} className="text-accent" />
                                    <span className="text-xs font-medium">
                                        Text size
                                    </span>
                                </div>
                                <span className="text-[11px] font-mono text-os-muted">
                                    {fontSize}px
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-[11px] text-os-muted">
                                    A
                                </span>
                                <input
                                    type="range"
                                    min={MIN_FONT_SIZE}
                                    max={MAX_FONT_SIZE}
                                    step={1}
                                    value={fontSize}
                                    onChange={(e) =>
                                        setFontSize(Number(e.target.value))
                                    }
                                    className="flex-1 accent-[var(--accent)]"
                                    style={{ touchAction: "auto" }}
                                    onPointerDown={(e) => e.stopPropagation()}
                                />
                                <span className="text-base text-os-muted font-medium">
                                    A
                                </span>
                            </div>
                        </div>
                    </div>
                </OsGlass>
            </motion.div>
        </>
    );
}