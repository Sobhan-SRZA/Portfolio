import { IconBrandWhatsapp } from "@tabler/icons-react";
import {
    GithubIcon,
    LinkedinIcon,
    TelegramIcon,
    InstagramIcon,
    ContactIcon,
} from "../icons/OSIcons";
import { PhoneIcon } from "lucide-react";

const links = [
    {
        label: "GitHub",
        value: "github.com/Sobhan-SRZA",
        href: "https://github.com/Sobhan-SRZA",
        Icon: GithubIcon
    },
    {
        label: "LinkedIn",
        value: "linkedin.com/in/sobhan-rasoulzadeh-asl-a0679635b",
        href: "https://linkedin.com/in/sobhan-rasoulzadeh-asl-a0679635b/",
        Icon: LinkedinIcon
    },
    {
        label: "Telegram",
        value: "t.me/Sobhan_SRZA",
        href: "https://t.me/Sobhan_SRZA",
        Icon: TelegramIcon
    },
    {
        label: "Telegram 2",
        value: "t.me/mrsinre",
        href: "https://t.me/mrsinre",
        Icon: TelegramIcon
    },
    {
        label: "Instagram",
        value: "instagram.com/mr.sinre",
        href: "https://instagram.com/mr.sinre",
        Icon: InstagramIcon,
    },
    {
        label: "WhatsApp",
        value: "+98 993 434 7502",
        href: "https://wa.me/+989934347502",
        Icon: IconBrandWhatsapp,
    },
    {
        label: "Phone Number",
        value: "+98 993 434 7502",
        href: "tel:+989934347502",
        Icon: PhoneIcon,
    }
];

export function ContactApp() {
    return (
        <div className="space-y-4 text-gray-200">
            <div>
                <h2 className="text-lg font-semibold text-[#FFE083]">Contact</h2>
                <p className="text-xs text-gray-400 mt-0.5">Let’s build something together</p>
            </div>

            <a
                href="mailto:sobhan.rasoulzadeh.asl@gmail.com"
                className="flex items-center gap-3 p-3 bg-[#2d3436] rounded-sm border border-gray-700/50 hover:border-[#FFE083]/50 transition-colors"
            >
                <ContactIcon size={20} />
                <div>
                    <div className="text-sm font-medium text-gray-100">Email</div>
                    <div className="text-xs text-gray-400">sobhan.rasoulzadeh.asl@gmail.com</div>
                </div>
            </a>

            <div className="grid gap-2">
                {links.map(({ label, value, href, Icon }) => (
                    <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-2.5 bg-[#2d3436] rounded-sm border border-gray-700/50 hover:border-[#FFE083]/50 transition-colors"
                    >
                        <Icon size={20} />
                        <div>
                            <div className="text-xs font-medium text-gray-100">{label}</div>
                            <div className="text-[11px] text-gray-400">{value}</div>
                        </div>
                    </a>
                ))}
            </div>

            <div className="text-[11px] text-gray-500 pt-1">
                Discord: <span className="text-gray-300">mr.sinre</span>
            </div>
        </div>
    );
}