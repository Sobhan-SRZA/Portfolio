"use client";

import { useWindowStore } from "../../store/useWindowStore";
import { AboutApp } from "./AboutApp";
import { ProjectsApp } from "./ProjectsApp";
import { SkillsApp } from "./SkillsApp";
import { ContactApp } from "./ContactApp";

const items = [
    { name: "About Me", icon: "👤", appId: "about", content: <AboutApp />, width: 500, height: 400 },
    { name: "Projects", icon: "📁", appId: "projects", content: <ProjectsApp />, width: 600, height: 460 },
    { name: "Skills", icon: "📊", appId: "skills", content: <SkillsApp />, width: 480, height: 420 },
    { name: "Contact", icon: "✉️", appId: "contact", content: <ContactApp />, width: 460, height: 400 },
];

export function FileManagerApp() {
    const openWindow = useWindowStore((s) => s.openWindow);

    return (
        <div className="text-gray-200">
            <div className="text-xs text-gray-500 mb-3">/home/srza</div>
            <div className="grid grid-cols-2 gap-2">
                {items.map((item) => (
                    <button
                        key={item.appId}
                        onDoubleClick={() =>
                            openWindow({
                                id: item.appId,
                                title: item.name,
                                icon: item.icon,
                                content: item.content,
                                x: 120,
                                y: 80,
                                width: item.width,
                                height: item.height,
                            })
                        }
                        title={`Double-click to open ${item.name}`}
                        className="flex flex-col items-center gap-1 p-3 rounded-sm hover:bg-white/5 border border-gray-700/40 transition-colors cursor-pointer select-none"
                    >
                        <span className="text-2xl">{item.icon}</span>
                        <span className="text-[11px]">{item.name}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}