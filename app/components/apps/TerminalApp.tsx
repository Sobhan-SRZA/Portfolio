"use client";

import { useState, useRef, useEffect } from "react";

const commands: Record<string, string> = {
    help: "Available: help, whoami, skills, projects, contact, clear, date, font, neofetch",
    whoami:
        "Sobhan Rasoulzadeh Asl — Full-Stack Developer (Mr.Sinre / Sobhan-SRZA). Founder of Persian Caesar.",
    skills:
        "JavaScript, TypeScript, Node.js, React, Next.js, NestJS, MongoDB, Python, C++, Git, Discord.js",
    projects:
        "Aparat.js · @persian-caesar/discord-player · All-For-One-Bot · Ticker Boy · Padio · DJ Boy · HyCom",
    contact:
        "Email: sobhan.rasoulzadeh.asl@gmail.com | GitHub: github.com/Sobhan-SRZA | Telegram: t.me/Sobhan_SRZA",
    font: "Open Start Menu → Font Size, or Settings → Typography.",
    neofetch: [
        "          SRZA OS 5.0",
        "     .--.   Host: portfolio.local",
        "    |o_o |  Shell: srza-sh",
        "    |:_/ |  DE: XFCE-inspired",
        "   //   \\ \\ Theme: cyan / teal",
        "  (|     | ) Stack: Next.js · React",
        " /'\\_   _/`\\ CPU: full-stack mode",
        " \\___)=(___/",
    ].join("\n"),
};

type Line = { type: "cmd" | "out" | "sys"; text: string };

export function TerminalApp() {
    const [lines, setLines] = useState<Line[]>([
        { type: "sys", text: "SRZA OS 5.0 LTS — Terminal" },
        { type: "sys", text: "Type `help` for commands · `neofetch` for system info" },
    ]);
    const [input, setInput] = useState("");
    const [history, setHistory] = useState<string[]>([]);
    const [histIdx, setHistIdx] = useState(-1);
    const endRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [lines]);

    const run = (cmd: string) => {
        const raw = cmd.trim();
        const clean = raw.toLowerCase();
        if (!clean) return;

        setHistory((h) => (raw ? [...h, raw] : h));
        setHistIdx(-1);

        if (clean === "clear") {
            setLines([]);
            return;
        }
        if (clean === "date") {
            setLines((l) => [
                ...l,
                { type: "cmd", text: `$ ${raw}` },
                { type: "out", text: new Date().toString() },
            ]);
            return;
        }
        const output = commands[clean] ?? `Command not found: ${clean}. Try \`help\`.`;
        setLines((l) => [
            ...l,
            { type: "cmd", text: `$ ${raw}` },
            ...output.split("\n").map((text) => ({ type: "out" as const, text })),
        ]);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowUp") {
            e.preventDefault();
            if (!history.length) return;
            const next = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
            setHistIdx(next);
            setInput(history[next] ?? "");
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (histIdx < 0) return;
            const next = histIdx + 1;
            if (next >= history.length) {
                setHistIdx(-1);
                setInput("");
            } else {
                setHistIdx(next);
                setInput(history[next] ?? "");
            }
        }
    };

    return (
        <div
            className="flex flex-col h-full -m-1 font-mono text-[13px] text-os-text-2"
            onClick={() => inputRef.current?.focus()}
        >
            <div className="flex-1 overflow-auto px-3 py-3 space-y-0.5">
                {lines.map((line, i) => (
                    <div
                        key={i}
                        className={
                            line.type === "cmd"
                                ? "text-accent-2 whitespace-pre-wrap"
                                : line.type === "sys"
                                  ? "text-os-muted whitespace-pre-wrap"
                                  : "text-os-text-2 whitespace-pre-wrap"
                        }
                    >
                        {line.text}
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
                className="flex items-center gap-2 border-t border-os-border px-3 py-2 bg-os-card/30"
            >
                <span className="text-accent-2 select-none">srza@os</span>
                <span className="text-os-muted select-none">:</span>
                <span className="text-accent select-none">~</span>
                <span className="text-accent-2 select-none">$</span>
                <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={onKeyDown}
                    className="flex-1 bg-transparent outline-none text-os-text caret-accent"
                    placeholder="command"
                    autoFocus
                    spellCheck={false}
                    autoComplete="off"
                />
            </form>
        </div>
    );
}
