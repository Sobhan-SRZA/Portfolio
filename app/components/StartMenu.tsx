"use client";

import { useWindowStore } from "../store/useWindowStore";
import { AboutApp } from "./apps/AboutApp";
// import { ProjectsApp } from "./apps/ProjectsApp";
// import { ContactApp } from "./apps/ContactApp";

const categories = [
    { name: "All", icon: "📋" },
    { name: "Internet", icon: "🌐" },
    { name: "Office", icon: "📄" },
    { name: "Multimedia", icon: "🎵" },
    { name: "Settings", icon: "⚙️" },
    { name: "System", icon: "💻" },
];

const apps = [
    { id: "about", title: "About Me", icon: "👤", category: "System", content: <AboutApp />, width: 480, height: 360 },
    // { id: "projects", title: "Projects", icon: "📁", category: "Office", content: <ProjectsApp />, width: 560, height: 420 },
    // { id: "contact", title: "Contact", icon: "✉️", category: "Internet", content: <ContactApp />, width: 440, height: 320 },
];

export function StartMenu({ onClose }: { onClose: () => void }) {
    const openWindow = useWindowStore((s) => s.openWindow);

    return (
        <div
            className="absolute bottom-10 left-2 w-80 bg-[#1e2226] border border-gray-600/60 rounded-sm shadow-2xl z-50 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
        >
            {/* هدر منو */}
            <div className="flex items-center gap-2 px-3 py-2 bg-[#2d3436] border-b border-gray-700/50">
                <span className="text-[#FFE083] text-lg">⊞</span>
                <span className="text-xs font-semibold text-gray-200">Linux Lite Menu</span>
            </div>

            <div className="flex h-72">
                {/* ستون دسته‌بندی‌ها */}
                <div className="w-28 border-r border-gray-700/50 py-2">
                    {categories.map((cat) => (
                        <button
                            key={cat.name}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-white/5 hover:text-[#FFE083] transition-colors text-left"
                        >
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                        </button>
                    ))}
                </div>

                {/* لیست برنامه‌ها */}
                <div className="flex-1 py-2 overflow-y-auto">
                    {apps.map((app) => (
                        <button
                            key={app.id}
                            onClick={() => {
                                openWindow({
                                    id: app.id,
                                    title: app.title,
                                    icon: app.icon,
                                    content: app.content,
                                    x: 150,
                                    y: 100,
                                    width: app.width,
                                    height: app.height,
                                });
                                onClose();
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-xs text-gray-200 hover:bg-[#FFE083]/10 hover:text-[#FFE083] transition-colors text-left"
                        >
                            <span className="text-lg">{app.icon}</span>
                            <div>
                                <div className="font-medium">{app.title}</div>
                                <div className="text-[10px] text-gray-500">{app.category}</div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}