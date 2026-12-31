"use client";

import { Suspense } from "react";
import { Desktop } from "@/app/components/Desktop";
import { Panel } from "@/app/components/Panel";
import { RouteSync } from "@/app/components/RouteSync";
import { BootScreen } from "@/app/components/BootScreen";
import { SettingsHydrator } from "@/app/components/SettingsHydrator";
import { MobileShell } from "@/app/components/MobileShell";
import { useIsMobile } from "@/app/hooks/useIsMobile";

export default function OSLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const isMobile = useIsMobile();

    return (
        <main
            className="relative w-full h-[100dvh] overflow-hidden bg-os-bg transition-colors duration-200"
            style={{
                backgroundImage:
                    "radial-gradient(circle at 18% 25%, color-mix(in srgb, var(--accent) 14%, transparent) 0%, transparent 48%), radial-gradient(circle at 82% 72%, color-mix(in srgb, var(--accent-2) 12%, transparent) 0%, transparent 48%)",
            }}
        >
            {isMobile ? (
                <MobileShell />
            ) : (
                <>
                    <Desktop />
                    <Suspense fallback={null}>
                        <Panel />
                    </Suspense>
                </>
            )}

            <RouteSync />
            {children}
            <BootScreen />
            <SettingsHydrator />
        </main>
    );
}