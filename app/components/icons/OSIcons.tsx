interface IconProps {
    className?: string;
    size?: number;
}

const base = (props: IconProps) => ({
    className: props.className,
    width: props.size ?? 24,
    height: props.size ?? 24,
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
});

export function AboutIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <circle cx="12" cy="8" r="4" fill="var(--accent)" />
            <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

export function ProjectsIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" fill="var(--accent-2)" />
            <path d="M3 10h18" stroke="var(--os-window)" strokeWidth="1.5" />
        </svg>
    );
}

export function SkillsIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <rect x="3" y="14" width="4" height="7" rx="1" fill="var(--accent)" />
            <rect x="10" y="9" width="4" height="12" rx="1" fill="var(--accent-soft, var(--accent))" />
            <rect x="17" y="4" width="4" height="17" rx="1" fill="var(--accent-2)" />
        </svg>
    );
}

export function ContactIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <rect x="3" y="5" width="18" height="14" rx="2" stroke="var(--accent)" strokeWidth="2" />
            <path d="M3 7l9 6 9-6" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

export function TerminalIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <rect x="2" y="4" width="20" height="16" rx="2" fill="var(--os-bg)" stroke="var(--accent)" strokeWidth="1.5" />
            <path d="M6 9l3 3-3 3M12 15h4" stroke="var(--accent-2)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function FilesIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <path d="M4 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" fill="var(--accent-2)" />
            <path d="M8 12h8M8 15h5" stroke="var(--os-window)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

export function MenuIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <rect x="3" y="4" width="18" height="18" rx="2" stroke="var(--accent)" strokeWidth="2" />
            <path d="M3 9h18" stroke="var(--accent)" strokeWidth="2" />
            <circle cx="7" cy="6.5" r="1" fill="var(--accent)" />
            <circle cx="10.5" cy="6.5" r="1" fill="var(--accent)" />
            <circle cx="14" cy="6.5" r="1" fill="var(--accent)" />
        </svg>
    );
}

export function ClockIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <circle cx="12" cy="12" r="9" stroke="var(--os-muted)" strokeWidth="1.5" />
            <path d="M12 7v5l3 2" stroke="var(--os-muted)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

export function VolumeIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <path d="M4 9h4l5-4v14l-5-4H4V9z" fill="var(--os-text-2)" />
        </svg>
    );
}

export function NetworkIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <path d="M2 8c4-2 16-2 20 0M5 12c3-1.5 11-1.5 14 0M8 16c2-1 6-1 8 0" stroke="var(--os-text-2)" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="12" cy="19" r="1" fill="var(--os-text-2)" />
        </svg>
    );
}

export function GithubIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <path
                d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49v-1.7c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.05a9.3 9.3 0 015 0c1.9-1.33 2.74-1.05 2.74-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9v2.82c0 .27.18.6.69.49A10.27 10.27 0 0022 12.25C22 6.58 17.52 2 12 2z"
                fill="var(--os-text)"
            />
        </svg>
    );
}

export function LinkedinIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <rect x="3" y="3" width="18" height="18" rx="2" fill="#0a66c2" />
            <path d="M7.5 10v7M7.5 7v.01M11 17v-4a2 2 0 014 0v4M11 10v7" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
}

export function TelegramIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <circle cx="12" cy="12" r="10" fill="#2AABEE" />
            <path d="M6 12l10-5-2 10-4-3-2 2v-3l6-4" fill="#fff" />
        </svg>
    );
}

export function InstagramIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <rect x="3" y="3" width="18" height="18" rx="5" stroke="#e1306c" strokeWidth="2" />
            <circle cx="12" cy="12" r="4" stroke="#e1306c" strokeWidth="2" />
            <circle cx="17" cy="7" r="1.2" fill="#e1306c" />
        </svg>
    );
}

export function PowerIcon(props: IconProps) {
    return (
        <svg
            {...base(props)}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 3v9" />
            <path d="M18.5 6.5a9 9 0 1 1-13 0" />
        </svg>
    );
}

export function SettingsIcon(props: IconProps) {
    return (
        <svg {...base(props)}>
            <circle cx="12" cy="12" r="3" stroke="var(--accent)" strokeWidth="2" />
            <path
                d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function PinIcon(props: IconProps) {
    return (
        <svg
            {...base(props)}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 17v5" />
            <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
        </svg>
    );
}