"use client";

import { useWindowStore } from "../store/useWindowStore";
import { Window } from "./Window";
import { AboutApp } from "./apps/AboutApp";
// import { ProjectsApp } from "./apps/ProjectsApp";
// import { ContactApp } from "./apps/ContactApp";

export function Desktop() {
    const windows = useWindowStore((s) => s.windows);
    const openWindow = useWindowStore((s) => s.openWindow);

    const desktopIcons = [
        {
            id: "about",
            label: "About Me",
            icon: "👤",
            content: <AboutApp />,
            width: 480,
            height: 360,
        },
        // {
        //     id: "projects",
        //     label: "Projects",
        //     icon: "📁",
        //     content: <ProjectsApp />,
        //     width: 560,
        //     height: 420,
        // },
        // {
        //     id: "contact",
        //     label: "Contact",
        //     icon: "✉️",
        //     content: <ContactApp />,
        //     width: 440,
        //     height: 320,
        // },
    ];

    return (
        <div
            className="relative w-full h-screen overflow-hidden bg-[#2d3436]"
            style={{
                backgroundImage:
                    "radial-gradient(circle at 20% 30%, rgba(255,224,131,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(99,110,114,0.15) 0%, transparent 50%)",
            }}
        >
            {/* آیکون‌های دسکتاپ */}
            <div className="absolute top-4 left-4 flex flex-col gap-4 z-10">
                {desktopIcons.map((item) => (
                    <button
                        key={item.id}
                        onClick={() =>
                            openWindow({
                                id: item.id,
                                title: item.label,
                                icon: item.icon,
                                content: item.content,
                                x: 120 + Math.random() * 80,
                                y: 80 + Math.random() * 60,
                                width: item.width,
                                height: item.height,
                            })
                        }
                        className="flex flex-col items-center gap-1 p-2 rounded hover:bg-white/10 transition-colors group"
                    >
                        <span className="text-3xl drop-shadow-md group-hover:scale-105 transition-transform">
                            {item.icon}
                        </span>
                        <span className="text-[11px] text-gray-200 font-medium drop-shadow-sm">
                            {item.label}
                        </span>
                    </button>
                ))}
            </div>

            {/* پنجره‌های باز */}
            {windows.map((win) => (
                <Window key={win.id} window={win} />
            ))}
        </div>
    );
}