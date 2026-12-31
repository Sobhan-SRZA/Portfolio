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

const BOOT_DURATION = 2800; // ms

export function BootScreen() {
    const [visible, setVisible] = useState(true);
    const [stageIndex, setStageIndex] = useState(0);

    // خاموش کردن صفحه بوت بعد از پایان
    useEffect(() => {
        const t = setTimeout(() => setVisible(false), BOOT_DURATION);
        return () => clearTimeout(t);
    }, []);

    // تغییر مراحل بوت به صورت زنده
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
                    exit={{
                        opacity: 0,
                        scale: 1.06,
                        filter: "blur(12px)",
                    }}
                    transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
                    className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden select-none"
                    style={{
                        backgroundColor: "#07090c",
                        backgroundImage:
                            "radial-gradient(circle at 50% 42%, rgba(59,130,246,0.14) 0%, transparent 45%), radial-gradient(circle at 50% 42%, rgba(255,224,131,0.06) 0%, transparent 35%)",
                    }}
                >
                    {/* خطوط اسکن‌لاین بسیار ملایم برای حس مانیتور/OS */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.03]"
                        style={{
                            backgroundImage:
                                "repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 4px)",
                        }}
                    />

                    {/* ─── مرکز: لوگو + حلقه‌های نوری ─── */}
                    <div className="relative flex items-center justify-center w-56 h-56 mb-6">
                        {/* هاله‌ی پشت لوگو */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: [0.35, 0.65, 0.35], scale: [0.95, 1.15, 0.95] }}
                            transition={{
                                delay: 0.1,
                                duration: 2.2,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute inset-4 rounded-full bg-blue-500/20 blur-3xl"
                        />

                        {/* حلقه‌ی مداری بیرونی */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 0.4, scale: 1, rotate: 360 }}
                            transition={{
                                opacity: { delay: 0.2, duration: 0.5 },
                                scale: { delay: 0.2, duration: 0.5, ease: "easeOut" },
                                rotate: { duration: 14, repeat: Infinity, ease: "linear" },
                            }}
                            className="absolute inset-0 rounded-full border border-dashed border-blue-400/30"
                        />

                        {/* حلقه‌ی پالس‌دار */}
                        <motion.div
                            initial={{ opacity: 0.6, scale: 0.75 }}
                            animate={{ opacity: 0, scale: 1.35 }}
                            transition={{
                                delay: 0.4,
                                duration: 1.8,
                                repeat: Infinity,
                                ease: "easeOut",
                            }}
                            className="absolute inset-3 rounded-full border border-blue-400/40"
                        />

                        {/* تایل لوگو */}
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
                                ease: [0.16, 1, 0.3, 1], // easeOutExpo-like
                            }}
                            className="relative z-10 w-24 h-24 rounded-[22px]  p-2.5 shadow-[0_0_45px_rgba(59,130,246,0.55)] ring-1 ring-blue-400/50 flex items-center justify-center"
                        >
                            <Image
                                src={logoImage}
                                alt="SRZA OS Logo"
                                priority
                                className="w-full h-full object-contain rounded-xl"
                            />
                        </motion.div>
                    </div>

                    {/* ─── عنوان SRZA OS ─── */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45, duration: 0.45 }}
                        className="text-center"
                    >
                        <div className="text-2xl font-bold text-white tracking-[0.28em] pl-[0.28em]">
                            SRZA
                            <span className="text-[#FFE083] ml-2">OS</span>
                        </div>
                        <div className="text-[10px] text-gray-500 tracking-[0.35em] mt-1.5 uppercase">
                            Personal Portfolio System
                        </div>
                    </motion.div>

                    {/* ─── نوار پیشرفت ─── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.3 }}
                        className="mt-8 w-64 h-1 rounded-full bg-gray-800/90 overflow-hidden relative"
                    >
                        <motion.div
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                                delay: 0.6,
                                duration: (BOOT_DURATION - 600) / 1000,
                                ease: "easeInOut",
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-[#FFE083] to-blue-400"
                        />
                    </motion.div>

                    {/* ─── اسپینر + متن مرحله بوت ─── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.75, duration: 0.3 }}
                        className="mt-5 flex items-center gap-2.5 h-5"
                    >
                        {/* اسپینر حلقه‌ای */}
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{
                                duration: 0.9,
                                repeat: Infinity,
                                ease: "linear",
                            }}
                            className="w-3.5 h-3.5 border-2 border-gray-700 border-t-blue-400 rounded-full shrink-0"
                        />

                        {/* متن متغیر مرحله بوت */}
                        <div className="relative overflow-hidden h-4 flex items-center">
                            <AnimatePresence mode="wait">
                                <motion.span
                                    key={stageIndex}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.2 }}
                                    className="text-[11px] text-gray-400 font-mono block"
                                >
                                    {BOOT_STAGES[stageIndex]}
                                </motion.span>
                            </AnimatePresence>
                        </div>
                    </motion.div>

                    {/* ─── فوتر ─── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9, duration: 0.4 }}
                        className="absolute bottom-7 flex items-center gap-2 text-[10px] text-gray-600 tracking-wider"
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FFE083]/70 animate-pulse" />
                        <span>SRZA OS · v5.0 · XFCE Desktop Environment</span>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}