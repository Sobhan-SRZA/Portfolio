"use client";

import { useMemo, useState } from "react";
import {
    Cpu,
    Activity,
    Layers3,
    Server,
    Database,
    Code2,
    Wrench,
    ArrowUpDown,
    Search,
} from "lucide-react";

type Category = "Language" | "Frontend" | "Backend" | "Data" | "Tooling" | "Bots";

interface SkillProcess {
    id: string;
    name: string;
    category: Category;
    /** proficiency 0–100, shown like CPU */
    load: number;
    /** years-ish weight for "mem" metaphor */
    memory: number;
    status: "Running" | "Idle" | "Peak";
}

const PROCESSES: SkillProcess[] = [
    { id: "js", name: "JavaScript", category: "Language", load: 95, memory: 6, status: "Peak" },
    { id: "ts", name: "TypeScript", category: "Language", load: 92, memory: 5, status: "Peak" },
    { id: "node", name: "Node.js", category: "Backend", load: 90, memory: 5, status: "Running" },
    { id: "react", name: "React", category: "Frontend", load: 88, memory: 4, status: "Running" },
    { id: "next", name: "Next.js", category: "Frontend", load: 85, memory: 4, status: "Running" },
    { id: "nest", name: "NestJS", category: "Backend", load: 80, memory: 3, status: "Running" },
    { id: "express", name: "Express", category: "Backend", load: 82, memory: 3, status: "Running" },
    { id: "mongo", name: "MongoDB", category: "Data", load: 78, memory: 3, status: "Running" },
    { id: "prisma", name: "Prisma", category: "Data", load: 72, memory: 2, status: "Idle" },
    { id: "py", name: "Python", category: "Language", load: 75, memory: 3, status: "Running" },
    { id: "cpp", name: "C++", category: "Language", load: 65, memory: 2, status: "Idle" },
    { id: "html", name: "HTML / CSS / SASS", category: "Frontend", load: 92, memory: 4, status: "Peak" },
    { id: "git", name: "Git / GitHub", category: "Tooling", load: 88, memory: 5, status: "Running" },
    { id: "api", name: "REST / GraphQL", category: "Backend", load: 85, memory: 4, status: "Running" },
    { id: "djs", name: "Discord.js", category: "Bots", load: 90, memory: 5, status: "Peak" },
    { id: "tg", name: "Telegraf / Grammy", category: "Bots", load: 86, memory: 4, status: "Running" },
    { id: "rn", name: "React Native", category: "Frontend", load: 70, memory: 2, status: "Idle" },
];

const CATEGORY_ICON: Record<Category, React.ComponentType<{ size?: number; className?: string }>> = {
    Language: Code2,
    Frontend: Layers3,
    Backend: Server,
    Data: Database,
    Tooling: Wrench,
    Bots: Activity,
};

type SortKey = "name" | "load" | "memory" | "category";

function loadColor(load: number) {
    if (load >= 90) return "from-accent to-accent-2";
    if (load >= 75) return "from-accent/90 to-accent-2/80";
    return "from-accent/70 to-os-muted";
}

function statusTone(status: SkillProcess["status"]) {
    if (status === "Peak") return "text-accent bg-accent/10 border-accent/30";
    if (status === "Running") return "text-success bg-success/10 border-success/25";
    return "text-os-muted bg-os-card-2 border-os-border";
}

export function SkillsApp() {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<Category | "All">("All");
    const [sortKey, setSortKey] = useState<SortKey>("load");
    const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");
    const [selected, setSelected] = useState<string | null>(PROCESSES[0]?.id ?? null);

    const categories = useMemo(() => {
        const set = new Set(PROCESSES.map((p) => p.category));
        return ["All", ...Array.from(set)] as const;
    }, []);

    const filtered = useMemo(() => {
        let list = PROCESSES.filter((p) => {
            const q = query.trim().toLowerCase();
            const matchQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
            const matchC = category === "All" || p.category === category;
            return matchQ && matchC;
        });
        list = [...list].sort((a, b) => {
            const dir = sortDir === "asc" ? 1 : -1;
            if (sortKey === "name" || sortKey === "category") {
                return a[sortKey].localeCompare(b[sortKey]) * dir;
            }
            return (a[sortKey] - b[sortKey]) * dir;
        });
        return list;
    }, [query, category, sortKey, sortDir]);

    const selectedProc = PROCESSES.find((p) => p.id === selected) ?? filtered[0];

    const avgLoad = Math.round(
        PROCESSES.reduce((s, p) => s + p.load, 0) / PROCESSES.length
    );
    const peakCount = PROCESSES.filter((p) => p.status === "Peak").length;
    const runningCount = PROCESSES.filter((p) => p.status !== "Idle").length;

    const toggleSort = (key: SortKey) => {
        if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        else {
            setSortKey(key);
            setSortDir(key === "name" || key === "category" ? "asc" : "desc");
        }
    };

    return (
        <div className="flex flex-col h-full min-h-0 text-os-text -m-1">
            {/* Header / system summary */}
            <header className="shrink-0 px-1 pb-3 border-b border-os-border/80">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2">
                            <Cpu size={18} className="text-accent" />
                            <h2 className="text-base font-semibold tracking-tight">
                                Skill Manager
                            </h2>
                        </div>
                        <p className="text-xs text-os-muted mt-1">
                            Live proficiency map — processes as skills
                        </p>
                    </div>
                    <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-os-muted">
                        <span className="px-1.5 py-0.5 rounded border border-os-border bg-os-card-2">
                            PID pool · {PROCESSES.length}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3">
                    <StatChip label="Avg load" value={`${avgLoad}%`} hint="proficiency" />
                    <StatChip label="Active" value={String(runningCount)} hint="running skills" />
                    <StatChip label="Peak" value={String(peakCount)} hint="core strengths" />
                </div>
            </header>

            {/* Toolbar */}
            <div className="shrink-0 flex flex-wrap items-center gap-2 py-2.5 px-1">
                <div className="relative flex-1 min-w-[140px]">
                    <Search
                        size={14}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-os-muted pointer-events-none"
                    />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Filter processes…"
                        className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-os-card border border-os-border text-os-text placeholder:text-os-muted outline-none focus:border-accent/50"
                    />
                </div>
                <div className="flex flex-wrap gap-1">
                    {categories.map((c) => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => setCategory(c as Category | "All")}
                            className={`px-2 py-1 text-[11px] rounded-md border transition-colors ${
                                category === c
                                    ? "border-accent/50 bg-accent/15 text-accent"
                                    : "border-os-border bg-os-card-2 text-os-text-2 hover:border-accent/30"
                            }`}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table + detail */}
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-2 px-1 pb-1">
                <div className="flex-1 min-h-0 overflow-auto rounded-md border border-os-border bg-os-card/40">
                    <table className="w-full text-left text-xs border-collapse">
                        <thead className="sticky top-0 z-10 bg-os-panel/95 backdrop-blur-sm border-b border-os-border">
                            <tr className="text-os-muted">
                                <Th label="Process" onClick={() => toggleSort("name")} active={sortKey === "name"} />
                                <Th label="Type" onClick={() => toggleSort("category")} active={sortKey === "category"} className="hidden sm:table-cell" />
                                <Th label="Load" onClick={() => toggleSort("load")} active={sortKey === "load"} />
                                <Th label="Mem" onClick={() => toggleSort("memory")} active={sortKey === "memory"} className="hidden md:table-cell" />
                                <th className="px-2 py-2 font-medium w-16">State</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((p) => {
                                const active = selectedProc?.id === p.id;
                                const Icon = CATEGORY_ICON[p.category];
                                return (
                                    <tr
                                        key={p.id}
                                        onClick={() => setSelected(p.id)}
                                        className={`cursor-default border-b border-os-border/50 transition-colors ${
                                            active
                                                ? "bg-accent/10"
                                                : "hover:bg-accent/5"
                                        }`}
                                    >
                                        <td className="px-2 py-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Icon size={14} className="text-accent shrink-0" />
                                                <span className="font-medium text-os-text truncate">
                                                    {p.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-2 py-2 text-os-muted hidden sm:table-cell">
                                            {p.category}
                                        </td>
                                        <td className="px-2 py-2 w-[28%] min-w-[100px]">
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 h-1.5 rounded-full bg-os-window border border-os-border/60 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full bg-gradient-to-r ${loadColor(p.load)}`}
                                                        style={{ width: `${p.load}%` }}
                                                    />
                                                </div>
                                                <span className="font-mono tabular-nums text-os-text-2 w-8 text-right">
                                                    {p.load}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-2 py-2 font-mono tabular-nums text-os-muted hidden md:table-cell">
                                            {p.memory}y
                                        </td>
                                        <td className="px-2 py-2">
                                            <span
                                                className={`inline-block px-1.5 py-0.5 rounded border text-[10px] ${statusTone(p.status)}`}
                                            >
                                                {p.status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-3 py-8 text-center text-os-muted">
                                        No processes match this filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Detail pane */}
                {selectedProc && (
                    <aside className="lg:w-44 shrink-0 rounded-md border border-os-border bg-os-card/60 p-3 space-y-3">
                        <div>
                            <div className="text-[10px] uppercase tracking-wider text-os-muted">
                                Selected
                            </div>
                            <div className="text-sm font-semibold text-os-text mt-0.5">
                                {selectedProc.name}
                            </div>
                            <div className="text-xs text-accent mt-0.5">
                                {selectedProc.category}
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-[11px] mb-1">
                                <span className="text-os-muted">Load</span>
                                <span className="font-mono text-os-text-2">
                                    {selectedProc.load}%
                                </span>
                            </div>
                            <div className="h-2 rounded-full bg-os-window border border-os-border overflow-hidden">
                                <div
                                    className={`h-full bg-gradient-to-r ${loadColor(selectedProc.load)}`}
                                    style={{ width: `${selectedProc.load}%` }}
                                />
                            </div>
                        </div>
                        <dl className="space-y-1.5 text-[11px]">
                            <div className="flex justify-between">
                                <dt className="text-os-muted">Memory</dt>
                                <dd className="font-mono text-os-text-2">
                                    ~{selectedProc.memory} yrs
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-os-muted">State</dt>
                                <dd className="text-os-text-2">{selectedProc.status}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-os-muted">PID</dt>
                                <dd className="font-mono text-os-text-2">
                                    {selectedProc.id}
                                </dd>
                            </div>
                        </dl>
                        <p className="text-[10px] leading-relaxed text-os-muted border-t border-os-border pt-2">
                            Load ≈ day-to-day confidence. Peak skills are used on most production work.
                        </p>
                    </aside>
                )}
            </div>
        </div>
    );
}

function StatChip({
    label,
    value,
    hint,
}: {
    label: string;
    value: string;
    hint: string;
}) {
    return (
        <div className="rounded-md border border-os-border bg-os-card-2/80 px-2.5 py-2">
            <div className="text-[10px] text-os-muted">{label}</div>
            <div className="text-sm font-semibold font-mono text-os-text tabular-nums mt-0.5">
                {value}
            </div>
            <div className="text-[10px] text-os-muted/80 mt-0.5 truncate">{hint}</div>
        </div>
    );
}

function Th({
    label,
    onClick,
    active,
    className = "",
}: {
    label: string;
    onClick: () => void;
    active: boolean;
    className?: string;
}) {
    return (
        <th className={`px-2 py-2 font-medium ${className}`}>
            <button
                type="button"
                onClick={onClick}
                className={`inline-flex items-center gap-1 hover:text-accent transition-colors ${
                    active ? "text-accent" : ""
                }`}
            >
                {label}
                <ArrowUpDown size={11} className="opacity-60" />
            </button>
        </th>
    );
}
