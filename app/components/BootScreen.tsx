"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import logoImage from "../../public/logo.png";

const BOOT_STAGES = [
    "Initializing SRZA OS kernel...",
    "Mounting /home/srza filesystem...",
    "Starting window manager (XFCE)...",
    "Loading portfolio applications...",
    "Preparing desktop environment...",
    "Welcome to SRZA OS",
];

const BOOT_DURATION = 2800;

export function BootScreen() {
    const [visible, setVisible] = useState(true);
    const [stageIndex, setStageIndex] = useState(0);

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
                    exit={{ opacity: 0, scale: 1.06, filter: "blur(12px)" }}
                    transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
                    className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden select-none"
                    style={{
                        backgroundColor: "#050d18",
                        backgroundImage:
                            "radial-gradient(circle at 50% 42%, rgba(56,189,248,0.18) 0%, transparent 45%), radial-gradient(circle at 50% 42%, rgba(45,212,191,0.10) 0%, transparent 38%)",
                    }}
                >
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.03]"
                        style={{
                            backgroundImage:
                                "repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 4px)",
                        }}
                    />

                    <div className="relative flex items-center justify-center w-56 h-56 mb-6">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{
                                opacity: [0.35, 0.65, 0.35],
                                scale: [0.95, 1.15, 0.95],
                            }}
                            transition={{
                                delay: 0.1,
                                duration: 2.2,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute inset-4 rounded-full bg-sky-500/25 blur-3xl"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 0.45, scale: 1, rotate: 360 }}
                            transition={{
                                opacity: { delay: 0.2, duration: 0.5 },
                                scale: { delay: 0.2, duration: 0.5, ease: "easeOut" },
                                rotate: { duration: 14, repeat: Infinity, ease: "linear" },
                            }}
                            className="absolute inset-0 rounded-full border border-dashed border-sky-400/35"
                        />

                        <motion.div
                            initial={{ opacity: 0.6, scale: 0.75 }}
                            animate={{ opacity: 0, scale: 1.35 }}
                            transition={{
                                delay: 0.4,
                                duration: 1.8,
                                repeat: Infinity,
                                ease: "easeOut",
                            }}
                            className="absolute inset-3 rounded-full border border-teal-400/45"
                        />

                        <motion.div
                            initial={{
                                opacity: 0,
                                scale: 0.55,
                                y: 15,
                                filter: "blur(14px)",
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                                y: 0,
                                filter: "blur(0px)",
                                rotate: 0,
                            }}
                            transition={{
                                delay: 0.15,
                                duration: 0.7,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className="relative z-10 w-24 h-24 rounded-[22px] p-2.5  shadow-[0_0_45px_rgba(56,189,248,0.6)] ring-1 ring-sky-400/60 flex items-center justify-center"
                        >
                            <Image
                                src={logoImage}
                                alt="SRZA OS Logo"
                                priority
                                className="w-full h-full object-contain rounded-xl"
                            />
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45, duration: 0.45 }}
                        className="text-center"
                    >
                        <div className="text-2xl font-bold text-white tracking-[0.28em] pl-[0.28em]">
                            SRZA
                            <span className="text-teal-400 ml-2">OS</span>
                        </div>
                        <div className="text-xs text-sky-200/70 tracking-[0.35em] mt-1.5 uppercase">
                            Personal Portfolio System
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.3 }}
                        className="mt-8 w-64 h-1 rounded-full bg-slate-800/90 overflow-hidden relative"
                    >
                        <motion.div
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                                delay: 0.6,
                                duration: (BOOT_DURATION - 600) / 1000,
                                ease: "easeInOut",
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-400"
                        />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.75, duration: 0.3 }}
                        className="mt-5 flex items-center gap-2.5 h-5"
                    >
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                            className="w-3.5 h-3.5 border-2 border-slate-700 border-t-sky-400 rounded-full shrink-0"
                        />

                        <div className="relative overflow-hidden h-4 flex items-center">
                            <AnimatePresence mode="wait">
                                <motion.span
                                    key={stageIndex}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.2 }}
                                    className="text-xs text-sky-200/70 font-mono block"
                                >
                                    {BOOT_STAGES[stageIndex]}
                                </motion.span>
                            </AnimatePresence>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9, duration: 0.4 }}
                        className="absolute bottom-7 flex items-center gap-2 text-xs text-slate-500 tracking-wider"
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400/80 animate-pulse" />
                        <span>SRZA OS · v5.0 · XFCE Desktop Environment</span>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}