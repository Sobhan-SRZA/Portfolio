"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useSettingsStore } from "../store/useSettingsStore";

const BOOT_STAGES_DESKTOP = [
    "Initializing SRZA OS kernel...",
    "Mounting /home/srza filesystem...",
    "Starting window manager...",
    "Loading portfolio applications...",
    "Preparing environment...",
    "Welcome to SRZA OS",
];

const BOOT_STAGES_MOBILE = [
    "Starting SRZA OS...",
    "Loading apps...",
    "Preparing home screen...",
    "Almost ready...",
    "Welcome",
];

const BOOT_DURATION = 2600;

function useIsNarrow() {
    const [narrow, setNarrow] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia("(max-width: 767px)");
        const apply = () => setNarrow(mq.matches);
        apply();
        mq.addEventListener("change", apply);
        return () => mq.removeEventListener("change", apply);
    }, []);
    return narrow;
}

export function BootScreen() {
    const [visible, setVisible] = useState(true);
    const [stageIndex, setStageIndex] = useState(0);
    const theme = useSettingsStore((s) => s.theme);
    const logoSrc = theme === "light" ? "/logo-light.png" : "/logo-dark.png";
    const isMobile = useIsNarrow();
    const stages = isMobile ? BOOT_STAGES_MOBILE : BOOT_STAGES_DESKTOP;

    useEffect(() => {
        const t = setTimeout(() => setVisible(false), BOOT_DURATION);
        return () => clearTimeout(t);
    }, []);

    useEffect(() => {
        setStageIndex(0);
        const step = BOOT_DURATION / stages.length;
        const interval = setInterval(() => {
            setStageIndex((prev) =>
                prev < stages.length - 1 ? prev + 1 : prev
            );
        }, step);
        return () => clearInterval(interval);
    }, [stages.length]);

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden select-none bg-os-boot-bg px-6"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle at 50% 42%, var(--os-desktop-grad-1) 0%, transparent 45%), radial-gradient(circle at 50% 42%, var(--os-desktop-grad-2) 0%, transparent 38%)",
                    }}
                >
                    <div className="relative flex flex-col items-center justify-center w-full max-w-sm">
                        {/* Logo */}
                        <div className="relative flex items-center justify-center w-28 h-28 sm:w-40 sm:h-40 mb-5">
                            <motion.div
                                animate={{ opacity: [0.35, 0.6, 0.35], scale: [0.95, 1.08, 0.95] }}
                                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute inset-4 rounded-full bg-accent/20 blur-2xl"
                            />
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-0 rounded-full border border-dashed border-accent/30"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.35, ease: "easeOut" }}
                                className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-[22px] p-2.5 bg-os-card shadow-[0_0_35px_var(--os-glow)] ring-1 ring-accent/50 flex items-center justify-center"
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

                        {/* Name */}
                        <div className="text-center">
                            <div className="text-2xl font-bold text-os-text tracking-[0.22em] pl-[0.22em]">
                                SRZA<span className="text-accent-2 ml-1.5">OS</span>
                            </div>
                            <div className="text-[11px] text-os-muted tracking-[0.28em] mt-1.5 uppercase">
                                {isMobile ? "Mobile Experience" : "Personal Portfolio System"}
                            </div>
                        </div>

                        {/* Circular loader + stage under logo/name */}
                        <div className="mt-8 flex flex-col items-center gap-3 w-full">
                            <div className="relative w-11 h-11">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 0.95, repeat: Infinity, ease: "linear" }}
                                    className="absolute inset-0 rounded-full border-[2.5px] border-os-border border-t-accent"
                                />
                                <motion.div
                                    animate={{ rotate: -360 }}
                                    transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                                    className="absolute inset-1.5 rounded-full border-2 border-transparent border-b-accent-2/70"
                                />
                            </div>

                            <div className="h-5 flex items-center justify-center min-h-[1.25rem]">
                                <AnimatePresence mode="wait">
                                    <motion.span
                                        key={`${isMobile}-${stageIndex}`}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.14 }}
                                        className="text-xs text-os-text-2 text-center px-2"
                                    >
                                        {stages[Math.min(stageIndex, stages.length - 1)]}
                                    </motion.span>
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    <div className="absolute bottom-8 left-0 right-0 flex justify-center">
                        <div className="flex items-center gap-2 text-[11px] text-os-muted tracking-wide">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent-2/80 animate-pulse" />
                            <span>{isMobile ? "SRZA OS · v5.0" : "SRZA OS · v5.0"}</span>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
