// app/components/PowerDialog.tsx
"use client";

import { motion } from "framer-motion";
import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type PointerEvent as ReactPointerEvent,
} from "react";
import { PowerIcon } from "./icons/OSIcons";

interface PowerDialogProps {
    onCancel: () => void;
    variant?: "desktop" | "mobile";
}

type Stage = "confirm" | "shutting-down" | "shutdown";

function usePowerStage() {
    const [stage, setStage] = useState<Stage>("confirm");

    useEffect(() => {
        if (stage !== "shutting-down") return;
        const t = window.setTimeout(() => {
            setStage("shutdown");
            try {
                window.close();
            } catch {
                // ignore
            }
            window.setTimeout(() => {
                try {
                    if (!document.hidden) {
                        window.location.replace("about:blank");
                    }
                } catch {
                    // ignore
                }
            }, 700);
        }, 1500);
        return () => window.clearTimeout(t);
    }, [stage]);

    return { stage, setStage };
}

function DesktopPowerDialog({ onCancel }: { onCancel: () => void }) {
    const { stage, setStage } = usePowerStage();

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[400] flex items-center justify-center"
            style={{
                backgroundColor:
                    stage === "confirm"
                        ? "var(--os-overlay)"
                        : "var(--os-overlay-solid)",
                transition: "background-color 0.3s ease",
            }}
            onClick={stage === "confirm" ? onCancel : undefined}
        >
            {stage === "confirm" && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                        duration: 0.15,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-[420px] max-w-[calc(100vw-2rem)] bg-os-menu border border-os-border-strong rounded-md shadow-2xl overflow-hidden"
                >
                    <div className="p-5 flex items-start gap-4">
                        <div className="w-12 h-12 shrink-0 rounded-full bg-red-500/10 border border-danger/35 flex items-center justify-center">
                            <PowerIcon
                                size={24}
                                className="text-danger-text"
                            />
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-os-text">
                                Shut down SRZA OS?
                            </h3>
                            <p className="text-sm text-os-text-2 mt-1 leading-relaxed">
                                Are you sure you want to shut down? This will
                                close the site and attempt to close the
                                browser tab.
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
                        transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        className="w-12 h-12 border-4 border-os-border-strong border-t-accent rounded-full mx-auto mb-4"
                    />
                    <p className="text-base text-os-text-2">
                        Shutting down...
                    </p>
                    <p className="text-xs text-os-muted mt-2">
                        SRZA OS · v1.0
                    </p>
                </motion.div>
            )}

            {stage === "shutdown" && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="text-center text-os-text-2"
                >
                    <PowerIcon
                        size={64}
                        className="mx-auto mb-4 text-os-muted"
                    />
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

function MobilePowerDialogView({ onCancel }: { onCancel: () => void }) {
    const { stage, setStage } = usePowerStage();
    const THUMB = 48;
    const TRACK_H = 56;
    const PAD = 4;

    const [offset, setOffset] = useState(0);
    const [dragging, setDragging] = useState(false);
    const [maxOffset, setMaxOffset] = useState(0);

    const offsetRef = useRef(0);
    const startClientX = useRef(0);
    const startOffset = useRef(0);
    const trackRef = useRef<HTMLDivElement>(null);

    const setOffsetBoth = (v: number) => {
        offsetRef.current = v;
        setOffset(v);
    };

    useLayoutEffect(() => {
        if (stage !== "confirm") return;
        const measure = () => {
            const el = trackRef.current;
            if (!el) return;
            setMaxOffset(Math.max(0, el.clientWidth - THUMB - PAD * 2));
        };
        measure();
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [stage]);

    const triggerShutdown = () => {
        if (stage !== "confirm") return;
        setDragging(false);
        setStage("shutting-down");
    };

    const onThumbDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (stage !== "confirm") return;
        e.stopPropagation();
        e.preventDefault();
        startClientX.current = e.clientX;
        startOffset.current = offsetRef.current;
        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
            // ignore
        }
        setDragging(true);
    };

    const onThumbMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (!dragging) return;
        e.stopPropagation();
        const dx = e.clientX - startClientX.current;
        const limit = Math.max(
            0,
            (trackRef.current?.clientWidth ?? 0) - THUMB - PAD * 2
        );
        const next = Math.max(
            0,
            Math.min(limit, startOffset.current + dx)
        );
        setOffsetBoth(next);
    };

    const onThumbUp = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (!dragging) return;
        e.stopPropagation();
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }
        setDragging(false);

        const limit = Math.max(
            0,
            (trackRef.current?.clientWidth ?? 0) - THUMB - PAD * 2
        );
        if (offsetRef.current >= limit * 0.82) {
            triggerShutdown();
        } else {
            setOffsetBoth(0);
        }
    };

    const progress = maxOffset > 0 ? Math.min(1, offset / maxOffset) : 0;

    return (
        <motion.div
            data-power-dialog
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[500] bg-os-boot-bg/90 backdrop-blur-xl flex flex-col items-center justify-center px-6 select-none touch-none"
            onClick={stage === "confirm" ? onCancel : undefined}
        >
            {stage === "confirm" && (
                <div
                    className="w-full max-w-sm flex flex-col items-center"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="w-16 h-16 rounded-full border border-danger/40 bg-danger/10 flex items-center justify-center mb-10">
                        <PowerIcon size={28} className="text-danger-text" />
                    </div>

                    <div
                        ref={trackRef}
                        className="relative w-full max-w-[280px] rounded-full bg-os-bg/10 border border-os-border/15 backdrop-blur-md overflow-hidden touch-none"
                        style={{ height: TRACK_H }}
                    >
                        <span
                            className="absolute inset-0 flex items-center justify-center text-sm font-medium text-os-text/75 pointer-events-none"
                            style={{ opacity: 1 - progress }}
                        >
                            Slide to power off
                        </span>

                        <div
                            onPointerDown={onThumbDown}
                            onPointerMove={onThumbMove}
                            onPointerUp={onThumbUp}
                            onPointerCancel={onThumbUp}
                            className="absolute rounded-full bg-gradient-to-b from-red-500 to-red-600 text-os-text shadow-lg flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
                            style={{
                                width: THUMB,
                                height: THUMB,
                                top: PAD,
                                left: PAD + offset,
                                transition: dragging
                                    ? "none"
                                    : "left 180ms cubic-bezier(0.3, 0.9, 0.4, 1)",
                            }}
                        >
                            <PowerIcon size={20} />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="mt-8 px-5 py-2 rounded-full text-xs text-os-text/70 bg-os-bg/5 border border-os-border/10 active:scale-95 transition-transform"
                    >
                        Cancel
                    </button>
                </div>
            )}

            {stage === "shutting-down" && (
                <div className="flex flex-col items-center text-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                            duration: 1.1,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        className="w-12 h-12 border-4 border-os-border/15 border-t-white/80 rounded-full mb-4"
                    />
                    <p className="text-sm text-os-text/80">Shutting down...</p>
                </div>
            )}

            {stage === "shutdown" && (
                <div className="flex flex-col items-center text-center">
                    <PowerIcon size={56} className="text-os-text/40 mb-4" />
                    <p className="text-base font-medium text-os-text/80">
                        Powered off
                    </p>
                    <p className="text-xs text-os-text/40 mt-1">SRZA OS</p>
                </div>
            )}
        </motion.div>
    );
}

export function PowerDialog({
    onCancel,
    variant = "desktop",
}: PowerDialogProps) {
    if (variant === "mobile") {
        return <MobilePowerDialogView onCancel={onCancel} />;
    }
    return <DesktopPowerDialog onCancel={onCancel} />;
}

export function MobilePowerDialog({ onCancel }: { onCancel: () => void }) {
    return <PowerDialog variant="mobile" onCancel={onCancel} />;
}