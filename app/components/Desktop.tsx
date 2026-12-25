"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useWindowStore } from "../store/useWindowStore";
import { Window } from "./Window";
import { AboutApp } from "./apps/AboutApp";
import { ProjectsApp } from "./apps/ProjectsApp";
import { SkillsApp } from "./apps/SkillsApp";
import { ContactApp } from "./apps/ContactApp";
import { TerminalApp } from "./apps/TerminalApp";
import { FileManagerApp } from "./apps/FileManagerApp";
import {
    AboutIcon, ProjectsIcon, SkillsIcon, ContactIcon, TerminalIcon, FilesIcon,
} from "./icons/OSIcons";

export function Desktop() {
    const windows = useWindowStore((s) => s.windows);
    const openWindow = useWindowStore((s) => s.openWindow);

    // آیکون انتخاب‌شده (کلیک تک)
    const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
    // موقعیت‌های ذخیره‌شده‌ی آیکون‌ها بعد از درگ
    const [iconPositions, setIconPositions] = useState<Record<string, { x: number; y: number }>>({});
    // رفرنس کانتینر برای محدود کردن درگ به صفحه
    const containerRef = useRef<HTMLDivElement>(null);

    const desktopIcons = [
        { id: "about", label: "About Me", Icon: AboutIcon, content: <AboutApp />, width: 500, height: 400 },
        { id: "projects", label: "Projects", Icon: ProjectsIcon, content: <ProjectsApp />, width: 600, height: 460 },
        { id: "skills", label: "Skills", Icon: SkillsIcon, content: <SkillsApp />, width: 480, height: 420 },
        { id: "contact", label: "Contact", Icon: ContactIcon, content: <ContactApp />, width: 460, height: 400 },
        { id: "terminal", label: "Terminal", Icon: TerminalIcon, content: <TerminalApp />, width: 560, height: 360 },
        { id: "files", label: "Files", Icon: FilesIcon, content: <FileManagerApp />, width: 440, height: 340 },
    ];

    return (
        <div
            ref={containerRef}
            className="relative w-full h-screen overflow-hidden bg-[#2d3436]"
            style={{
                backgroundImage:
                    "radial-gradient(circle at 20% 30%, rgba(255,224,131,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(99,110,114,0.15) 0%, transparent 50%)",
            }}
            onClick={(e) => {
                // کلیک روی پس‌زمینه‌ی خالی → دسلکت
                if (e.target === e.currentTarget) setSelectedIconId(null);
            }}
        >
            {/* آیکون‌های دسکتاپ — درگ + سلکت + دابل‌کلیک */}
            {desktopIcons.map((item, index) => (
                <motion.button
                    key={item.id}
                    drag
                    dragConstraints={containerRef}
                    dragMomentum={false}
                    dragElastic={0}
                    whileDrag={{ cursor: "grabbing" }}
                    onDragStart={() => setSelectedIconId(item.id)}
                    onDragEnd={(_, info) => {
                        setIconPositions((prev) => ({
                            ...prev,
                            [item.id]: {
                                x: (prev[item.id]?.x ?? 0) + info.offset.x,
                                y: (prev[item.id]?.y ?? 0) + info.offset.y,
                            },
                        }));
                    }}
                    onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIconId(item.id);
                    }}
                    onDoubleClick={(e) => {
                        e.stopPropagation();
                        openWindow({
                            id: item.id,
                            title: item.label,
                            icon: item.label,
                            content: item.content,
                            x: 120 + Math.random() * 80,
                            y: 80 + Math.random() * 60,
                            width: item.width,
                            height: item.height,
                        });
                        setSelectedIconId(null);
                    }}
                    style={{
                        position: "absolute",
                        left: 16,
                        top: 16 + index * 84,
                        x: iconPositions[item.id]?.x ?? 0,
                        y: iconPositions[item.id]?.y ?? 0,
                        zIndex: selectedIconId === item.id ? 11 : 10,
                    }}
                    className={`flex flex-col items-center gap-1 p-2 rounded w-20 cursor-grab select-none transition-colors ${selectedIconId === item.id
                            ? "bg-[#FFE083]/20 ring-1 ring-[#FFE083]/70"
                            : "hover:bg-white/10"
                        }`}
                >
                    <item.Icon size={32} className="drop-shadow-md pointer-events-none" />
                    <span className="text-[10px] text-gray-200 font-medium text-center leading-tight pointer-events-none">
                        {item.label}
                    </span>
                </motion.button>
            ))}

            {/* پنجره‌ها — AnimatePresence برای انیمیشن خروج */}
            <AnimatePresence>
                {windows.map((win) => (
                    <Window key={win.id} window={win} />
                ))}
            </AnimatePresence>
        </div>
    );
}