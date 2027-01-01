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
            try {
                window.close();
            } catch {
                // ignore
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
            className="fixed inset-0 z-[400] flex items-center justify-center"
            style={{
                backgroundColor:
                    stage === "confirm" ? "var(--os-overlay)" : "var(--os-overlay-solid)",
                transition: "background-color 0.3s ease",
            }}
            onClick={stage === "confirm" ? onCancel : undefined}
        >
            {stage === "confirm" && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-[420px] max-w-[calc(100vw-2rem)] bg-os-menu border border-os-border-strong rounded-md shadow-2xl overflow-hidden"
                >
                    <div className="p-5 flex items-start gap-4">
                        <div className="w-12 h-12 shrink-0 rounded-full bg-red-500/10 border border-danger/35 flex items-center justify-center">
                            <PowerIcon size={24} className="text-danger-text" />
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-os-text">
                                Shut down SRZA OS?
                            </h3>
                            <p className="text-sm text-os-text-2 mt-1 leading-relaxed">
                                Are you sure you want to shut down? This will close the
                                site and attempt to close the browser tab.
                            </p>
                        </div>
                    </div>
                    <div className="px-5 py-3 bg-os-menu-2 flex justify-end gap-2 border-t border-os-border">
                        <button
                            onClick={onCancel}
                            className="px-4 py-1.5 text-sm text-os-text-2 hover:bg-accent/10 hover:text-os-text rounded-sm transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => setStage("shutting-down")}
                            className="px-4 py-1.5 text-sm text-os-text bg-red-600/85 hover:bg-red-600 rounded-sm transition-colors"
                        >
                            Shut down
                        </button>
                    </div>
                </motion.div>
            )}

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
                        className="w-12 h-12 border-4 border-os-border-strong border-t-accent rounded-full mx-auto mb-4"
                    />
                    <p className="text-base text-os-text-2">Shutting down...</p>
                    <p className="text-xs text-os-muted mt-2">SRZA OS · v1.0</p>
                </motion.div>
            )}

            {stage === "shutdown" && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="text-center text-os-text-2"
                >
                    <PowerIcon size={64} className="mx-auto mb-4 text-os-muted" />
                    <p className="text-xl font-medium text-os-text">
                        It's now safe to close this tab.
                    </p>
                    <p className="text-base mt-2 text-os-muted">
                        Powered off · SRZA OS
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 text-sm text-accent hover:underline transition-colors"
                    >
                        Power on (Restart)
                    </button>
                </motion.div>
            )}
        </motion.div>
    );
}