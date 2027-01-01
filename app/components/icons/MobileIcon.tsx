// app/components/MobileIcon.tsx
"use client";

import type {
    PointerEvent as ReactPointerEvent,
    ReactNode,
} from "react";
import { ICON, ICON_RADIUS, type ItemId } from "../mobile/mobileUtils";

interface MobileIconProps {
    id: ItemId;
    label: string;
    editing: boolean;
    dragging: boolean;
    showLabel: boolean;
    children: ReactNode;
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => void;
}

export function MobileIcon({
    id,
    label,
    editing,
    dragging,
    showLabel,
    children,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
}: MobileIconProps) {
    return (
        <button
            type="button"
            data-item-id={id}
            aria-label={label}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            onContextMenu={(e) => e.preventDefault()}
            className={`relative touch-none select-none flex items-center justify-center ${editing && !dragging ? "srza-jiggle" : ""
                }`}
            style={{
                width: ICON,
                height: ICON,
                pointerEvents: "auto",
                touchAction: "none",
            }}
        >
            <div
                className="transition-transform duration-100"
                style={{
                    transform: dragging ? "scale(1.08)" : "scale(1)",
                    transformOrigin: "center",
                }}
            >
                <div
                    className={`flex items-center justify-center bg-os-card border border-os-border ${dragging
                            ? "shadow-2xl ring-1 ring-os-text/25"
                            : "shadow-sm"
                        }`}
                    style={{
                        width: ICON,
                        height: ICON,
                        borderRadius: ICON_RADIUS,
                    }}
                >
                    {children}
                </div>
            </div>

            {showLabel && (
                <span
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-1 text-[10.5px] leading-tight text-os-text/90 text-center truncate pointer-events-none"
                    style={{ width: ICON + 16 }}
                >
                    {label}
                </span>
            )}
        </button>
    );
}