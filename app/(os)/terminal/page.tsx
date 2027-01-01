"use client";

import { useEffect } from "react";
import { useWindowStore } from "@/app/store/useWindowStore";
import { APPS, appToWindowState } from "@/app/lib/apps";

export default function TerminalPage() {
    const openWindow = useWindowStore((s) => s.openWindow);
    useEffect(() => {
        openWindow(appToWindowState(APPS.terminal));
    }, [openWindow]);
    return null;
}
