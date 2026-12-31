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
        <main className="relative w-screen h-screen overflow-hidden">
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