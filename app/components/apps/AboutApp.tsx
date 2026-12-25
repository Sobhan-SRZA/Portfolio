export function AboutApp() {
    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#FFE083]">About Me</h2>
            <p className="text-gray-300 leading-relaxed">
                Hi, I'm a developer passionate about building interactive web experiences.
                I love Linux, open-source, and minimalist design.
            </p>
            <div className="flex gap-4 text-xs text-gray-400">
                <span>📍 Location</span>
                <span>💼 Role</span>
                <span>🎓 Education</span>
            </div>
        </div>
    );
}

// components/apps/ProjectsApp.tsx
export function ProjectsApp() {
    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#FFE083]">Projects</h2>
            <div className="grid gap-3">
                {['OS Portfolio', 'CLI Tool', 'Open Source Contribution'].map((p) => (
                    <div
                        key={p}
                        className="p-3 bg-[#2d3436] rounded-sm border border-gray-700/50 hover:border-[#FFE083]/40 transition-colors"
                    >
                        <div className="text-sm font-medium text-gray-200">{p}</div>
                        <div className="text-xs text-gray-500 mt-1">Description of {p}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// components/apps/ContactApp.tsx
export function ContactApp() {
    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#FFE083]">Contact</h2>
            <div className="space-y-2 text-sm text-gray-300">
                <div>📧 email@example.com</div>
                <div>🐙 github.com/username</div>
                <div>💼 linkedin.com/in/username</div>
            </div>
        </div>
    );
}