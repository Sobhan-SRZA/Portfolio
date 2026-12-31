import { Suspense } from "react";
import { Desktop } from "@/app/components/Desktop";
import { Panel } from "@/app/components/Panel";
import { RouteSync } from "@/app/components/RouteSync";
import { BootScreen } from "@/app/components/BootScreen";
import { SettingsHydrator } from "@/app/components/SettingsHydrator";

export default function OSLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <main
            className="relative w-screen h-screen overflow-hidden bg-[#2d3436]"
            style={{
                backgroundImage:
                    "radial-gradient(circle at 20% 30%, rgba(255,224,131,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(99,110,114,0.15) 0%, transparent 50%)",
            }}
        >
            <Desktop />
            <Suspense fallback={null}>
                <Panel />
            </Suspense>
            <RouteSync />
            {children}
            <BootScreen />
            <SettingsHydrator />
        </main>
    );
}