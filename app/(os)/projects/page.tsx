"use client";

import { useEffect } from "react";
import { useWindowStore } from "@/app/store/useWindowStore";
import { APPS, appToWindowState } from "@/app/lib/apps";

export default function ProjectsPage() {
    const openWindow = useWindowStore((s) => s.openWindow);
    useEffect(() => {
        openWindow(appToWindowState(APPS.projects));
    }, [openWindow]);
    return null;
}
