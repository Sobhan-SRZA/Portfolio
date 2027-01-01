"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useWindowStore } from "../store/useWindowStore";

export function RouteSync() {
    const router = useRouter();
    const pathname = usePathname();
    const activeWindowId = useWindowStore((s) => s.activeWindowId);
    const isFirstRun = useRef(true);

    useEffect(() => {
        if (isFirstRun.current) {
            isFirstRun.current = false;
            return;
        }
        const target = activeWindowId ? `/${activeWindowId}` : "/";
        if (pathname !== target) {
            router.replace(target);
        }
    }, [activeWindowId, pathname, router]);

    return null;
}
