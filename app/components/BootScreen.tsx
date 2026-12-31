"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useSettingsStore } from "../store/useSettingsStore";

const BOOT_STAGES = [
    "Initializing SRZA OS kernel...",
    "Mounting /home/srza filesystem...",
    "Starting window manager (XFCE)...",
    "Loading portfolio applications...",
    "Preparing desktop environment...",
    "Welcome to SRZA OS",
];

const BOOT_DURATION = 2600;

export function BootScreen() {
    const [visible, setVisible] = useState(true);
    const [stageIndex, setStageIndex] = useState(0);
    const theme = useSettingsStore((s) => s.theme);
    const logoSrc = theme === "light" ? "/logo-light.png" : "/logo-dark.png";

    useEffect(() => {
        const t = setTimeout(() => setVisible(false), BOOT_DURATION);
        return () => clearTimeout(t);
    }, []);

    useEffect(() => {
        const step = BOOT_DURATION / BOOT_STAGES.length;
        const interval = setInterval(() => {
            setStageIndex((prev) =>
                prev < BOOT_STAGES.length - 1 ? prev + 1 : prev
            );
        }, step);
        return () => clearInterval(interval);
    }, []);

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden select-none bg-os-boot-bg"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle at 50% 42%, var(--os-desktop-grad-1) 0%, transparent 45%), radial-gradient(circle at 50% 42%, var(--os-desktop-grad-2) 0%, transparent 38%)",
                    }}
                >
                    <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44 mb-4 sm:mb-5">
                        {/* Halo */}
                        <motion.div
                            animate={{ opacity: [0.35, 0.6, 0.35], scale: [0.95, 1.1, 0.95] }}
                            transition={{
                                duration: 2.2,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute inset-4 rounded-full bg-accent/20 blur-2xl"
                        />

                        {/* Orbit ring */}
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 rounded-full border border-dashed border-accent/30"
                        />

                        {/* Pulse ring */}
                        <motion.div
                            animate={{ opacity: [0.5, 0], scale: [0.8, 1.3] }}
                            transition={{
                                duration: 1.8,
                                repeat: Infinity,
                                ease: "easeOut",
                            }}
                            className="absolute inset-3 rounded-full border border-accent-2/40"
                        />

                        {/* Logo tile */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.35, ease: "easeOut" }}
                            className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl sm:rounded-[22px] p-2 sm:p-2.5 bg-os-card shadow-[0_0_35px_var(--os-glow)] ring-1 ring-accent/50 flex items-center justify-center"
                        >
                            <Image
                                src={logoSrc}
                                alt="SRZA OS Logo"
                                width={80}
                                height={80}
                                priority
                                className="w-full h-full object-contain rounded-xl"
                            />
                        </motion.div>
                    </div>

                    <div className="text-center">
                        <div className="text-xl sm:text-2xl font-bold text-os-text tracking-[0.28em] pl-[0.28em]">
                            SRZA<span className="text-accent-2 ml-2">OS</span>
                        </div>
                        <div className="text-xs text-os-muted tracking-[0.35em] mt-1.5 uppercase">
                            Personal Portfolio System
                        </div>
                    </div>

                    <div className="mt-6 sm:mt-8 w-56 sm:w-64 h-1 rounded-full bg-os-card overflow-hidden relative">
                        <motion.div
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                                duration: (BOOT_DURATION - 400) / 1000,
                                ease: "easeInOut",
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-accent via-accent-soft to-accent-2"
                        />
                    </div>

                    <div className="mt-4 sm:mt-5 flex items-center gap-2.5 h-5">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                            className="w-3.5 h-3.5 border-2 border-os-border border-t-accent rounded-full shrink-0"
                        />

                        <div className="relative overflow-hidden h-4 flex items-center">
                            <AnimatePresence mode="wait">
                                <motion.span
                                    key={stageIndex}
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{ duration: 0.12 }}
                                    className="text-xs text-os-text-2 font-mono block"
                                >
                                    {BOOT_STAGES[stageIndex]}
                                </motion.span>
                            </AnimatePresence>
                        </div>
                    </div>

                    <div className="absolute bottom-7 flex items-center gap-2 text-xs text-os-muted tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent-2/80 animate-pulse" />
                        <span>SRZA OS · v5.0 · XFCE Desktop Environment</span>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}