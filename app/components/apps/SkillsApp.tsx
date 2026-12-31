const skills = [
    { name: "JavaScript", level: 95 },
    { name: "TypeScript", level: 92 },
    { name: "Node.js", level: 90 },
    { name: "React.js", level: 88 },
    { name: "Next.js", level: 85 },
    { name: "NestJS", level: 80 },
    { name: "MongoDB", level: 78 },
    { name: "Python", level: 75 },
    { name: "C++", level: 65 },
    { name: "HTML / CSS / SASS", level: 92 },
    { name: "Git", level: 88 },
    { name: "API (REST / GraphQL)", level: 85 },
];

export function SkillsApp() {
    return (
        <div className="space-y-4 text-os-text">
            <div>
                <h2 className="text-lg font-semibold text-accent">Skills</h2>
                <p className="text-xs text-os-text-2 mt-0.5">Technologies I work with daily</p>
            </div>

            <div className="space-y-3">
                {skills.map((s) => (
                    <div key={s.name}>
                        <div className="flex justify-between text-xs mb-1">
                            <span className="text-os-text-2">{s.name}</span>
                            <span className="text-os-muted font-mono">{s.level}%</span>
                        </div>
                        <div className="h-2 bg-os-card rounded-full overflow-hidden border border-os-border/50">
                            <div
                                className="h-full bg-gradient-to-r from-accent to-accent-2 rounded-full transition-all"
                                style={{ width: `${s.level}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}