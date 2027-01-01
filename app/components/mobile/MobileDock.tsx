// app/components/MobileDock.tsx
"use client";

import type { RefObject } from "react";
import { OsGlass } from "../OsGlass";
import {
    ICON,
    DOCK_PAD_X,
    DOCK_GAP,
    DOCK_PANEL_H,
    DOCK_ZONE_H,
    dockWidth,
} from "./mobileUtils";

interface MobileDockProps {
    zoneRef: RefObject<HTMLDivElement | null>;
    visualCount: number;
    hoverIndex: number;
    isDragging: boolean;
}

export function MobileDock({
    zoneRef,
    visualCount,
    hoverIndex,
    isDragging,
}: MobileDockProps) {
    return (
        <div
            ref={zoneRef}
            data-dock
            className="shrink-0 px-3 z-40 flex items-center justify-center"
            style={{ height: DOCK_ZONE_H }}
        >
            {visualCount > 0 && (
                <OsGlass
                    variant="panel"
                    borderRadius={28}
                    className="border border-os-border shadow-2xl overflow-hidden transition-[width] duration-150 ease-out"
                    style={{
                        width: dockWidth(visualCount),
                        height: DOCK_PANEL_H,
                    }}
                >
                    <div
                        className="flex items-center justify-center h-full w-full"
                        style={{
                            gap: DOCK_GAP,
                            paddingLeft: DOCK_PAD_X,
                            paddingRight: DOCK_PAD_X,
                        }}
                    >
                        {Array.from({ length: visualCount }).map((_, i) => {
                            const isHover = isDragging && hoverIndex === i;
                            return (
                                <div
                                    key={`dock-slot-${i}`}
                                    data-dock-slot={i}
                                    className="relative flex items-center justify-center shrink-0"
                                    style={{
                                        width: ICON,
                                        height: ICON,
                                    }}
                                >
                                    {isHover && (
                                        <div
                                            className="absolute rounded-[21px] border pointer-events-none"
                                            style={{
                                                width: ICON + 10,
                                                height: ICON + 10,
                                                borderColor:
                                                    "color-mix(in srgb, var(--os-text) 32%, transparent)",
                                            }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </OsGlass>
            )}
        </div>
    );
}