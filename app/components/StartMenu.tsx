"use client";

import { useWindowStore } from "../store/useWindowStore";
import { AboutApp } from "./apps/AboutApp";
import { ProjectsApp } from "./apps/ProjectsApp";
import { SkillsApp } from "./apps/SkillsApp";
import { ContactApp } from "./apps/ContactApp";
import { TerminalApp } from "./apps/TerminalApp";
import { FileManagerApp } from "./apps/FileManagerApp";
import {
    AboutIcon, ProjectsIcon, SkillsIcon, ContactIcon, TerminalIcon, FilesIcon,
    MenuIcon,
} from "./icons/OSIcons";

const apps = [
    { id: "about", title: "About Me", category: "System", Icon: AboutIcon, content: <AboutApp />, width: 500, height: 400 },
    { id: "projects", title: "Projects", category: "Office", Icon: ProjectsIcon, content: <ProjectsApp />, width: 600, height: 460 },
    { id: "skills", title: "Skills", category: "System", Icon: SkillsIcon, content: <SkillsApp />, width: 480, height: 420 },
    { id: "contact", title: "Contact", category: "Internet", Icon: ContactIcon, content: <ContactApp />, width: 460, height: 400 },
    { id: "terminal", title: "Terminal", category: "System", Icon: TerminalIcon, content: <TerminalApp />, width: 560, height: 360 },
    { id: "files", title: "Files", category: "System", Icon: FilesIcon, content: <FileManagerApp />, width: 440, height: 340 },
];

export function StartMenu({ onClose }: { onClose: () => void }) {
    const openWindow = useWindowStore((s) => s.openWindow);

    return (
        <div
            className="absolute bottom-10 left-2 w-80 bg-[#1e2226] border border-gray-600/60 rounded-sm shadow-2xl z-50 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex items-center gap-2 px-3 py-2 bg-[#2d3436] border-b border-gray-700/50">
                <MenuIcon size={18} />
                <span className="text-xs font-semibold text-gray-200">Linux Lite Menu</span>
            </div>

            <div className="p-2 grid grid-cols-2 gap-1">
                {apps.map((app) => (
                    <button
                        key={app.id}
                        onClick={() => {
                            openWindow({
                                id: app.id,
                                title: app.title,
                                icon: app.title,
                                content: app.content,
                                x: 150,
                                y: 100,
                                width: app.width,
                                height: app.height,
                            });
                            onClose();
                        }}
                        className="flex flex-col items-center gap-1 p-2 rounded-sm hover:bg-[#FFE083]/10 transition-colors"
                    >
                        <app.Icon size={24} />
                        <span className="text-[10px] text-gray-300">{app.title}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}