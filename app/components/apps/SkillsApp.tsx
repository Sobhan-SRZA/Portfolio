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
        <div className="space-y-4 text-gray-200">
            <div>
                <h2 className="text-lg font-semibold text-[#FFE083]">Skills</h2>
                <p className="text-xs text-gray-400 mt-0.5">Technologies I work with daily</p>
            </div>

            <div className="space-y-3">
                {skills.map((s) => (
                    <div key={s.name}>
                        <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-300">{s.name}</span>
                            <span className="text-gray-500 font-mono">{s.level}%</span>
                        </div>
                        <div className="h-1.5 bg-[#2d3436] rounded-full overflow-hidden">
                            <div
                                className="h-full bg-[#FFE083] rounded-full transition-all"
                                style={{ width: `${s.level}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}