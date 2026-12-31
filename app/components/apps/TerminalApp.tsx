"use client";
import { useState, useRef, useEffect } from "react";

const commands: Record<string, string> = {
    help: "Available commands: help, whoami, skills, projects, contact, clear, date, font",
    whoami:
        "Sobhan Rasoulzadeh Asl — Full-Stack Developer (Mr.Sinre / Sobhan-SRZA). Founder of Persian Caesar.",
    skills:
        "JavaScript, TypeScript, Node.js, React, Next.js, NestJS, MongoDB, Python, C++, Git",
    projects:
        "Aparat.js, @persian-caesar/discord-player, All-For-One-Bot, Ticker Boy, Padio, DJ Boy, HyCom",
    contact:
        "Email: sobhan.rasoulzadeh.asl@gmail.com | GitHub: github.com/Sobhan-SRZA | Telegram: t.me/Sobhan_SRZA",
    date: "",
    font: "Open the Start Menu → right panel → Font Size slider to customize.",
};

export function TerminalApp() {
    const [lines, setLines] = useState<string[]>([
        "SRZA OS 1.0 LTS (XFCE) — Terminal",
        "Type `help` to see available commands.",
    ]);
    const [input, setInput] = useState("");
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [lines]);

    const run = (cmd: string) => {
        const clean = cmd.trim().toLowerCase();
        if (!clean) return;
        if (clean === "clear") {
            setLines([]);
            return;
        }
        if (clean === "date") {
            setLines((l) => [...l, `$ ${cmd}`, new Date().toString()]);
            return;
        }
        const output = commands[clean] ?? `Command not found: ${clean}. Try \`help\`.`;
        setLines((l) => [...l, `$ ${cmd}`, output]);
    };

    return (
        <div className="flex flex-col h-full bg-[#1a1d1f] font-mono text-sm text-gray-300">
            <div className="flex-1 overflow-auto p-4 space-y-1.5">
                {lines.map((line, i) => (
                    <div key={i} className={line.startsWith("$") ? "text-[#a8e6a3]" : "text-gray-300"}>
                        {line}
                    </div>
                ))}
                <div ref={endRef} />
            </div>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    run(input);
                    setInput("");
                }}
                className="flex items-center gap-2 border-t border-gray-700 px-4 py-2"
            >
                <span className="text-[#a8e6a3]">$</span>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 bg-transparent outline-none text-gray-200"
                    placeholder="type a command..."
                    autoFocus
                />
            </form>
        </div>
    );
}