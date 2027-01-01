import React from "react";
import { AboutApp } from "@/app/components/apps/AboutApp";
import { ProjectsApp } from "@/app/components/apps/ProjectsApp";
import { SkillsApp } from "@/app/components/apps/SkillsApp";
import { ContactApp } from "@/app/components/apps/ContactApp";
import { TerminalApp } from "@/app/components/apps/TerminalApp";
import { FileManagerApp } from "@/app/components/apps/FileManagerApp";
import { SettingsApp } from "@/app/components/apps/SettingsApp";
import {
    AboutIcon,
    ProjectsIcon,
    SkillsIcon,
    ContactIcon,
    TerminalIcon,
    FilesIcon,
    SettingsIcon,
} from "@/app/components/icons/OSIcons";

export type AppId =
    | "about"
    | "projects"
    | "skills"
    | "contact"
    | "terminal"
    | "files"
    | "settings";

export interface SourceRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface AppConfig {
    id: AppId;
    title: string;
    emojiIcon: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
    content: React.ReactNode;
    width: number;
    height: number;
}

export const APPS: Record<AppId, AppConfig> = {
    about: {
        id: "about",
        title: "About Me",
        emojiIcon: "👤",
        Icon: AboutIcon,
        content: <AboutApp />,
        width: 500,
        height: 400,
    },
    projects: {
        id: "projects",
        title: "Projects",
        emojiIcon: "📁",
        Icon: ProjectsIcon,
        content: <ProjectsApp />,
        width: 640,
        height: 500,
    },
    skills: {
        id: "skills",
        title: "Skill Manager",
        emojiIcon: "📊",
        Icon: SkillsIcon,
        content: <SkillsApp />,
        width: 720,
        height: 520,
    },
    contact: {
        id: "contact",
        title: "Contact",
        emojiIcon: "✉️",
        Icon: ContactIcon,
        content: <ContactApp />,
        width: 480,
        height: 520,
    },
    terminal: {
        id: "terminal",
        title: "Terminal",
        emojiIcon: "💻",
        Icon: TerminalIcon,
        content: <TerminalApp />,
        width: 580,
        height: 400,
    },
    files: {
        id: "files",
        title: "Files",
        emojiIcon: "🗂️",
        Icon: FilesIcon,
        content: <FileManagerApp />,
        width: 480,
        height: 380,
    },
    settings: {
        id: "settings",
        title: "Settings",
        emojiIcon: "⚙️",
        Icon: SettingsIcon,
        content: <SettingsApp />,
        width: 560,
        height: 460,
    },
};

export const APP_LIST = Object.values(APPS);

export function appToWindowState(app: AppConfig, sourceRect?: SourceRect) {
    return {
        id: app.id,
        title: app.title,
        icon: app.emojiIcon,
        content: app.content,
        x: 120 + Math.random() * 80,
        y: 80 + Math.random() * 60,
        width: app.width,
        height: app.height,
        sourceRect,
    };
}