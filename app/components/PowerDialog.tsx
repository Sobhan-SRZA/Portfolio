"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { PowerIcon } from "./icons/OSIcons";

interface PowerDialogProps {
    onCancel: () => void;
}

type Stage = "confirm" | "shutting-down" | "shutdown";

export function PowerDialog({ onCancel }: PowerDialogProps) {
    const [stage, setStage] = useState<Stage>("confirm");

    useEffect(() => {
        if (stage !== "shutting-down") return;
        const t = setTimeout(() => {
            setStage("shutdown");
            
            // تلاش برای بستن تب (اکثر مرورگرها فقط تب‌های اسکریپت-باز شده رو می‌بندن)
            try {
                window.close();
            } catch {
                // نادیده بگیر — کاربر پیام "safe to close" رو می‌بینه
            }
        }, 2000);
        return () => clearTimeout(t);
    }, [stage]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
            style={{
                backgroundColor:
                    stage === "confirm" ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,1)",
                transition: "background-color 0.3s ease",
            }}
            onClick={stage === "confirm" ? onCancel : undefined}
        >
            {/* مرحله‌ی تأیید */}
            {stage === "confirm" && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-[420px] max-w-[calc(100vw-2rem)] bg-[#1e2226] border border-gray-600/60 rounded-md shadow-2xl overflow-hidden"
                >
                    <div className="p-5 flex items-start gap-4">
                        <div className="w-12 h-12 shrink-0 rounded-full bg-[#FFE083]/10 border border-[#FFE083]/30 flex items-center justify-center">
                            <PowerIcon size={24} className="text-[#FFE083]" />
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-gray-100">
                                Shut down SRZA OS?
                            </h3>
                            <p className="text-sm text-gray-400 mt-1 leading-relaxed">
                                Are you sure you want to shut down? This will close the
                                site and attempt to close the browser tab.
                            </p>
                        </div>
                    </div>
                    <div className="px-5 py-3 bg-[#2d3436] flex justify-end gap-2 border-t border-gray-700/50">
                        <button
                            onClick={onCancel}
                            className="px-4 py-1.5 text-sm text-gray-300 hover:bg-white/5 rounded-sm transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => setStage("shutting-down")}
                            className="px-4 py-1.5 text-sm text-white bg-red-600/80 hover:bg-red-600 rounded-sm transition-colors"
                        >
                            Shut down
                        </button>
                    </div>
                </motion.div>
            )}

            {/* مرحله‌ی Shutting down */}
            {stage === "shutting-down" && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="text-center"
                >
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                        className="w-12 h-12 border-4 border-gray-700 border-t-[#FFE083] rounded-full mx-auto mb-4"
                    />
                    <p className="text-base text-gray-400">Shutting down...</p>
                    <p className="text-[10px] text-gray-600 mt-2">SRZA OS . v1.0</p>
                </motion.div>
            )}

            {/* مرحله‌ی خاموش */}
            {stage === "shutdown" && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="text-center text-gray-500"
                >
                    <PowerIcon size={64} className="mx-auto mb-4 text-gray-700" />
                    <p className="text-xl font-medium text-gray-400">
                        It's now safe to close this tab.
                    </p>
                    <p className="text-base mt-2 text-gray-600">
                        Powered off · SRZA OS
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 text-sm text-gray-600 hover:text-gray-400 underline transition-colors"
                    >
                        Power on (Restart)
                    </button>
                </motion.div>
            )}
        </motion.div>
    );
}