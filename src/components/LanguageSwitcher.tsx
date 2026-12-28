
import {
    Popover,
    PopoverButton,
    PopoverPanel
} from "@headlessui/react";

import {
    ChevronDownIcon
} from "@heroicons/react/24/outline";

import { useTranslation } from "react-i18next";

type MenuPlacement = "top" | "bottom" | "left" | "right";

interface LanguageSwitcherProps {
    onChange?: () => void;
    placement?: MenuPlacement;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
    onChange,
    placement = "bottom"
}) => {
    const { i18n } = useTranslation();

    const languages = [
        { code: "en", name: "English", dir: "ltr" },
        { code: "fa", name: "فارسی", dir: "rtl" }
    ];

    const currentLanguage =
        languages.find((lang) => lang.code === i18n.language) || languages[0];

    const isRTL = currentLanguage.dir === "rtl";

    const placementClasses: Record<
        MenuPlacement,
        {
            position: string;
            animation: string;
            openAnimation: string;
            closedAnimation: string;
            arrowRotation: string;
        }
    > = {
        top: {
            position: "bottom-full mb-2 left-1/2 -translate-x-1/2",
            animation: "origin-bottom",
            openAnimation: "scale-100",
            closedAnimation: "scale-95",
            arrowRotation: "rotate-180"
        },
        bottom: {
            position: "top-full mt-2 left-1/2 -translate-x-1/2",
            animation: "origin-top",
            openAnimation: "scale-100",
            closedAnimation: "scale-95",
            arrowRotation: "rotate-0"
        },
        left: {
            position: "right-full mr-2 top-1/2 -translate-y-1/2",
            animation: "origin-right",
            openAnimation: "scale-100",
            closedAnimation: "scale-95",
            arrowRotation: "-rotate-90"
        },
        right: {
            position: "left-full ml-2 top-1/2 -translate-y-1/2",
            animation: "origin-left",
            openAnimation: "scale-100",
            closedAnimation: "scale-95",
            arrowRotation: "rotate-90"
        }
    };

    const currentPlacement = placementClasses[placement];

    const handleLanguageChange = (code: string) => {
        if (code === currentLanguage.code) return;

        i18n.changeLanguage(code);

        const direction = code === "fa" ? "rtl" : "ltr";

        document.documentElement.setAttribute("lang", code);
        document.documentElement.setAttribute("dir", direction);

        localStorage.setItem("language", code);

        onChange?.();
    };

    return (
        <Popover className="relative inline-flex">
            {({ open, close }) => (
                <>
                    <PopoverButton
                        className="
                            inline-flex items-center gap-x-3
                            cursor-pointer
                            rounded-md border border-(--border)
                            bg-transparent px-3 py-1.5
                            text-sm font-medium text-(--text)
                            transition-all duration-200
                            hover:bg-(--nav-hover)
                            hover:text-(--nav-text-hover)
                            focus:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-(--accent)
                        "
                        aria-label="Select language"
                        aria-expanded={open}
                    >
                        <span>{currentLanguage.name}</span>

                        <ChevronDownIcon
                            className={`
                                h-4 w-4 shrink-0
                                transition-transform duration-200
                                ${open
                                    ? currentPlacement.arrowRotation
                                    : "rotate-0"
                                }
                            `}
                            aria-hidden="true"
                        />
                    </PopoverButton>

                    <PopoverPanel
                        static
                        className={`
                            absolute z-50 w-36
                            rounded-lg border border-(--border)
                            bg-(--lgs-bg)
                            p-1.5 shadow-lg
                            transition-all duration-200 ease-out
                            ${currentPlacement.position}
                            ${currentPlacement.animation}
                            ${open
                                ? `visible opacity-100 ${currentPlacement.openAnimation} pointer-events-auto`
                                : `invisible opacity-0 ${currentPlacement.closedAnimation} pointer-events-none`
                            }
                        `}
                    >
                        <div
                            dir={isRTL ? "rtl" : "ltr"}
                            className="flex flex-col gap-1"
                        >
                            {languages.map((lang) => {
                                const isActive =
                                    currentLanguage.code === lang.code;

                                return (
                                    <button
                                        key={lang.code}
                                        type="button"
                                        dir={lang.dir}
                                        onClick={() => {
                                            handleLanguageChange(lang.code);
                                            close();
                                        }}
                                        aria-current={isActive ? "true" : undefined}
                                        className={`
                                            flex w-full items-center
                                            rounded-md px-3 py-2
                                            text-sm font-medium
                                            transition-all duration-150
                                            ${lang.dir === "rtl"
                                                ? "text-right"
                                                : "text-left"
                                            }
                                            ${isActive
                                                ? `
                                                    border border-(--accent)
                                                    bg-(--accent-hover)/30
                                                    text-(--text)
                                                    cursor-default
                                                `
                                                : `
                                                    border border-transparent
                                                    text-(--text)
                                                    cursor-pointer
                                                    hover:bg-(--nav-hover)
                                                    hover:text-(--nav-text-hover)
                                                `
                                            }
                                        `}
                                    >
                                        {lang.name}
                                    </button>
                                );
                            })}
                        </div>
                    </PopoverPanel>
                </>
            )}
        </Popover>
    );
};

export default LanguageSwitcher;

/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */
