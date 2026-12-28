
import {
    Bars3Icon,
    XMarkIcon
} from "@heroicons/react/24/outline";

import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState
} from "react";

import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router-dom";

import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";

const LOGO_CONFIG = {
    enabled: true,
    light: "/images/logo-light.png",
    dark: "/images/logo-dark.png",
    alt: "Sobhan-SRZA",
    width: 42,
    height: 42
};

const DESKTOP_BREAKPOINT = 1149;

const getCurrentTheme = (): boolean => {
    if (typeof document === "undefined") return false;

    const root = document.documentElement;

    return (
        root.classList.contains("dark") ||
        root.dataset.theme === "dark"
    );
};

const Header: React.FC = () => {
    const { t, i18n } = useTranslation();
    const location = useLocation();

    // Language
    const isRTL = i18n.language.startsWith("fa");
    const direction = isRTL ? "rtl" : "ltr";

    // Mobile menu
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    // Theme
    const [themeIsAnimating, themeSetIsAnimating] = useState(false);
    const [themeIsDark, themeSetIsDark] = useState(getCurrentTheme);

    // Navigation
    const navRef = useRef<HTMLElement>(null);
    const navRefs = useRef<(HTMLAnchorElement | null)[]>([]);
    const highlightRef = useRef<HTMLDivElement>(null);

    const navItems = [
        { name: t("home"), href: "/" },
        { name: t("projects"), href: "/projects" },
        { name: t("contact"), href: "/contact" },
        { name: t("biography"), href: "/biography" },
        { name: t("social"), href: "/social" }
    ];

    // Logo changes automatically with the active theme.
    // Dark site -> light logo
    // Light site -> dark logo
    const logoSrc = themeIsDark
        ? LOGO_CONFIG.light
        : LOGO_CONFIG.dark;

    // Sync theme with the actual document theme.
    useEffect(() => {
        const root = document.documentElement;

        const syncTheme = () => {
            themeSetIsDark(getCurrentTheme());
        };

        syncTheme();

        const observer = new MutationObserver(syncTheme);

        observer.observe(root, {
            attributes: true,
            attributeFilter: ["class", "data-theme"]
        });

        return () => observer.disconnect();
    }, []);

    // Update active route and close mobile menu after navigation.
    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    // Close mobile menu when language changes.
    useEffect(() => {
        setMobileMenuOpen(false);
    }, [i18n.language]);

    // Update active navigation highlight.
    const updateHighlight = () => {
        const nav = navRef.current;
        const highlight = highlightRef.current;

        if (!nav || !highlight) return;

        const activeIndex = navItems.findIndex(
            (item) =>
                location.pathname === item.href ||
                (
                    item.href !== "/" &&
                    location.pathname.startsWith(`${item.href}/`)
                )
        );

        const activeElement = navRefs.current[activeIndex];

        if (!activeElement) {
            highlight.style.opacity = "0";
            return;
        }

        const navRect = nav.getBoundingClientRect();
        const itemRect = activeElement.getBoundingClientRect();

        // Always calculate physical left position.
        // This avoids RTL/LTR transform inconsistencies.
        const left = itemRect.left - navRect.left;
        const top = itemRect.top - navRect.top;

        highlight.style.left = `${left}px`;
        highlight.style.top = `${top}px`;
        highlight.style.width = `${itemRect.width}px`;
        highlight.style.height = `${itemRect.height}px`;
        highlight.style.opacity = "1";
    };

    // Recalculate highlight after language, route or layout changes.
    useLayoutEffect(() => {
        let frame = requestAnimationFrame(updateHighlight);

        const nav = navRef.current;

        const observer = nav
            ? new ResizeObserver(() => {
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(updateHighlight);
            })
            : null;

        if (nav && observer) {
            observer.observe(nav);

            navRefs.current.forEach((element) => {
                if (element) observer.observe(element);
            });
        }

        window.addEventListener("resize", updateHighlight);

        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
            window.removeEventListener("resize", updateHighlight);
        };
    }, [location.pathname, i18n.language, isRTL]);

    // Mobile menu scroll lock and Escape handling.
    useEffect(() => {
        if (!mobileMenuOpen) return;

        const previousOverflow = document.documentElement.style.overflow;

        document.documentElement.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMobileMenuOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.documentElement.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [mobileMenuOpen]);

    // Close menu when entering desktop viewport.
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= DESKTOP_BREAKPOINT) {
                setMobileMenuOpen(false);
            }
        };

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    // Hamburger animation.
    const toggleMobileMenu = () => {
        setMobileMenuOpen((prev) => !prev);
        setIsAnimating(true);

        window.setTimeout(() => {
            setIsAnimating(false);
        }, 300);
    };

    // Shared logo markup.
    const renderLogo = (mobile = false) => (
        <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={`
            inline-flex min-w-0 max-w-full
            items-center
            gap-[clamp(4px,1.5vw,8px)]
            whitespace-nowrap
            text-(--text)
            transition-colors duration-300
            hover:text-(--nav-text-hover)
            ${mobile
                    ? "text-xl"
                    : "text-[clamp(11px,3.8vw,24px)]"
                }
        `}
        >
            {LOGO_CONFIG.enabled && (
                <img
                    src={logoSrc}
                    alt={LOGO_CONFIG.alt}
                    width={LOGO_CONFIG.width}
                    height={LOGO_CONFIG.height}
                    className={`
                    shrink-0
                    object-contain
                    transition-all duration-300
                    ${mobile
                            ? "h-10 w-10"
                            : "h-[clamp(25px,8vw,42px)] w-[clamp(25px,8vw,42px)]"
                        }
                `}
                />
            )}

            <span className="min-w-0 truncate font-bold tracking-tight">
                Sobhan-SRZA
            </span>

            <span className="shrink-0 text-(--primary)">/</span>

            <span className="min-w-0 truncate font-bold tracking-tight">
                Mr. Sinre
            </span>
        </NavLink>
    );

    // Desktop navigation markup.
    const renderDesktopNavigation = () => (
        <nav
            ref={navRef}
            dir={direction}
            aria-label="Global"
            className="
                relative hidden
                min-[1149px]:flex
                items-center
                gap-x-4 lg:gap-x-6
            "
        >
            {/* Active navigation highlight */}
            <div
                ref={highlightRef}
                className="
                    pointer-events-none
                    absolute
                    z-0
                    rounded-md
                    bg-(--nav-hover)
                    opacity-0
                    transition-all duration-300 ease-in-out
                "
            />

            {/* Navigation links */}
            {navItems.map((item, index) => (
                <NavLink
                    key={item.href}
                    to={item.href}
                    end={item.href === "/"}
                    ref={(element) => {
                        navRefs.current[index] = element;
                    }}
                    className={({ isActive }) => `
                        relative z-10
                        rounded-md
                        px-3 py-2
                        text-[15px]
                        min-[1184px]:text-[17px]
                        font-semibold
                        transition-colors duration-300
                        ${isActive
                            ? "text-(--nav-text-hover)"
                            : "text-(--text) hover:text-(--nav-text-hover)"
                        }
                    `}
                >
                    {item.name}
                </NavLink>
            ))}

            {/* Language and theme controls */}
            <div className="relative z-10 flex items-center gap-3">
                <LanguageSwitcher />

                <ThemeToggle
                    states={{
                        isAnimating: themeIsAnimating,
                        setIsAnimating: themeSetIsAnimating,
                        isDark: themeIsDark,
                        setIsDark: themeSetIsDark
                    }}
                />
            </div>
        </nav>
    );

    return (
        <>
            {/* Main Header */}
            <header
                dir="ltr"
                className="
        sticky top-0 left-0 z-50
        w-full
        bg-(--sec-bg)
        text-(--text)
        shadow-md
        backdrop-blur-xs
        transition-colors duration-300
    "
            >
                <div
                    className={`
                        relative mx-auto flex max-w-7xl
                        min-h-[clamp(64px,18vw,88px)]
                        items-center
                        gap-2
                        px-[clamp(3.25rem,9vw,5rem)]
                        py-3
                        sm:p-6
                        lg:px-8
                        ${isRTL
                            ? "justify-start min-[1149px]:justify-between"
                            : "justify-end min-[1149px]:justify-between"
                        }
                    `}
                >
                    {isRTL ? (
                        <>
                            {/* Persian: Logo on the left */}
                            <div className="flex min-w-0 max-w-full shrink items-center">
                                {renderLogo()}
                            </div>

                            {renderDesktopNavigation()}
                        </>
                    ) : (
                        <>
                            {renderDesktopNavigation()}

                            {/* English: Logo on the right */}
                            <div className="flex min-w-0 max-w-full shrink items-center">
                                {renderLogo()}
                            </div>
                        </>
                    )}

                    {/* Mobile Hamburger Button */}
                    <div
                        className={`
                            absolute top-1/2 z-[60]
                            flex -translate-y-1/2
                            min-[1149px]:hidden
                            ${isRTL ? "right-2" : "left-2"}
                        `}
                    >
                        <button
                            type="button"
                            onClick={toggleMobileMenu}
                            className="
                                relative grid
                                h-[clamp(36px,10vw,42px)]
                                w-[clamp(36px,10vw,42px)]
                                shrink-0 place-items-center
                                rounded-full
                                text-(--text)
                                transition-all duration-300
                                hover:bg-(--nav-btn-hover)
                                hover:text-(--primary)
                                focus:outline-none
                                z-50
                            "
                            aria-label={
                                mobileMenuOpen ? "Close menu" : "Open menu"
                            }
                            aria-expanded={mobileMenuOpen}
                        >
                            <Bars3Icon
                                className={`
                                    absolute h-[65%] w-[65%]
                                    transition-all duration-300 ease-in-out
                                    ${!mobileMenuOpen
                                        ? "rotate-0 scale-100 opacity-100"
                                        : "rotate-90 scale-0 opacity-0"
                                    }
                                `}
                            />

                            <XMarkIcon
                                className={`
                                    absolute h-[65%] w-[65%]
                                    transition-all duration-300 ease-in-out
                                    ${mobileMenuOpen
                                        ? "rotate-0 scale-100 opacity-100"
                                        : "-rotate-90 scale-0 opacity-0"
                                    }
                                `}
                            />

                            {isAnimating && (
                                <span
                                    className="
                                        absolute inset-0
                                        animate-ping
                                        rounded-full
                                        bg-(--primary)
                                        opacity-20
                                    "
                                />
                            )}
                        </button>
                    </div>
                </div>
            </header>


            {/* Mobile Menu Overlay */}
            <div
                className={`
                    fixed inset-0 z-40
                    bg-black/50
                    backdrop-blur-[9px]
                    transition-all duration-300
                    ${mobileMenuOpen
                        ? "visible pointer-events-auto opacity-100"
                        : "invisible pointer-events-none opacity-0"
                    }
                `}
                aria-hidden="true"
                onClick={() => setMobileMenuOpen(false)}
            />

            {/* Mobile Navigation Drawer */}
            <nav
                dir={direction}
                aria-label="Mobile navigation"
                aria-hidden={!mobileMenuOpen}
                className={`
                    fixed inset-y-0 z-40
                    box-border
                    flex h-dvh
                    w-screen max-w-none
                    flex-col justify-between
                    overflow-y-auto overflow-x-hidden
                    bg-(--sec-bg)
                    p-6
                    shadow-xl
                    backdrop-blur-xs
                    transition-transform duration-300 ease-in-out

                    ${isRTL ? "right-0 left-auto" : "left-0 right-auto"}

                    ${mobileMenuOpen
                        ? "translate-x-0"
                        : isRTL
                            ? "translate-x-full"
                            : "-translate-x-full"
                    }
                `}
                style={{
                    width: "100vw",
                    maxWidth: "100vw"
                }}
            >
                {/* Mobile Menu Header */}
                <div className={`flex w-full`}/>

                {/* Mobile Navigation Links */}
                <div className="flex w-full flex-col items-stretch gap-2 py-6">
                    {navItems.map((item, index) => (
                        <NavLink
                            key={item.href}
                            to={item.href}
                            end={item.href === "/"}
                            onClick={() => setMobileMenuOpen(false)}
                            tabIndex={mobileMenuOpen ? 0 : -1}
                            className={({ isActive }) => `
                                group relative block w-full
                                overflow-hidden rounded-xl
                                px-4 py-3
                                text-base font-semibold
                                backdrop-blur-md
                                transition-all duration-500
                                ${isRTL ? "text-right" : "text-left"}
                                ${isActive
                                    ? "bg-(--nav-hover) text-(--nav-text-hover) shadow-lg"
                                    : "text-(--text) hover:bg-(--nav-hover) hover:text-(--nav-text-hover)"
                                }
                            `}
                            style={{
                                transitionDelay: mobileMenuOpen
                                    ? `${index * 80 + 150}ms`
                                    : "0ms",
                                transform: mobileMenuOpen
                                    ? "translateX(0)"
                                    : `translateX(${isRTL ? "24px" : "-24px"})`,
                                opacity: mobileMenuOpen ? 1 : 0
                            }}
                        >
                            <span
                                className="
                        absolute inset-0 rounded-xl
                        bg-linear-to-r
                        from-(--primary)/0 to-(--primary)/0
                        transition-all duration-300
                        group-hover:from-(--primary)/10
                        group-hover:to-(--primary)/5
                    "
                            />

                            <span className="relative z-10">
                                {item.name}
                            </span>
                        </NavLink>
                    ))}
                </div>

                {/* Mobile Controls */}
                <div
                    dir={direction}
                    className={`
                        relative
                        flex w-full items-center justify-center
                        border-t border-(--text)/10
                        pt-6
                        transition-all duration-700
                        ${mobileMenuOpen
                            ? "translate-y-0 opacity-100"
                            : "translate-y-5 opacity-0"
                        }
                    `}
                    style={{
                        transitionDelay: mobileMenuOpen ? "650ms" : "0ms"
                    }}
                >
                    {/* Centered Language Switcher */}
                    <div className="relative z-[70] flex items-center justify-center">
                        <LanguageSwitcher
                            placement="top"
                            onChange={() => setMobileMenuOpen(false)}
                        />
                    </div>

                    {/* Theme Toggle at the opposite edge */}
                    <div className="absolute end-0 flex items-center justify-center">
                        <ThemeToggle
                            states={{
                                isAnimating: themeIsAnimating,
                                setIsAnimating: themeSetIsAnimating,
                                isDark: themeIsDark,
                                setIsDark: themeSetIsDark
                            }}
                        />
                    </div>
                </div>
            </nav>
        </>
    );
};

export default Header;

/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */
