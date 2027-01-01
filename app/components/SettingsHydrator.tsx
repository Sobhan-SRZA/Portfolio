"use client";

import { useEffect } from "react";
import { useSettingsStore } from "../store/useSettingsStore";

export function SettingsHydrator() {
    const hydrate = useSettingsStore((s) => s.hydrate);

    useEffect(() => {
        hydrate();
    }, [hydrate]);

    return null;
}
