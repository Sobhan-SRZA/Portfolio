"use client";

import { LiquidGlass } from "@persian-caesar/liquid-glass";
import type { CSSProperties, ReactNode } from "react";
import { useSettingsStore } from "../store/useSettingsStore";

type Variant = "panel" | "menu" | "window" | "popup";

interface OsGlassProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  variant?: Variant;
  borderRadius?: number;
  as?: React.ElementType;
}

const VARIANT: Record<
  Variant,
  {
    blur: number;
    contrast: number;
    brightness: number;
    saturation: number;
    shadowIntensity: number;
    displacementScale: number;
    elasticity: number;
    radius: number;
  }
> = {
  panel: {
    blur: 0.35,
    contrast: 1.15,
    brightness: 1.04,
    saturation: 1.15,
    shadowIntensity: 0.18,
    displacementScale: 0.7,
    elasticity: 0.45,
    radius: 0,
  },
  menu: {
    blur: 0.4,
    contrast: 1.18,
    brightness: 1.05,
    saturation: 1.2,
    shadowIntensity: 0.22,
    displacementScale: 0.9,
    elasticity: 0.55,
    radius: 10,
  },
  window: {
    blur: 0.50,
    contrast: 1.12,
    brightness: 1.03,
    saturation: 1.12,
    shadowIntensity: 0.2,
    displacementScale: 0.65,
    elasticity: 0.4,
    radius: 6,
  },
  popup: {
    blur: 0.38,
    contrast: 1.15,
    brightness: 1.05,
    saturation: 1.15,
    shadowIntensity: 0.2,
    displacementScale: 0.75,
    elasticity: 0.5,
    radius: 8,
  },
};

function tint(theme: "dark" | "light", variant: Variant): string {
  if (theme === "light") {
    if (variant === "panel") return "color-mix(in srgb, var(--os-panel) 55%, transparent)";
    if (variant === "window") return "color-mix(in srgb, var(--os-window) 62%, transparent)";
    return "color-mix(in srgb, var(--os-menu) 58%, transparent)";
  }
  if (variant === "panel") return "color-mix(in srgb, var(--os-panel) 48%, transparent)";
  if (variant === "window") return "color-mix(in srgb, var(--os-window) 52%, transparent)";
  return "color-mix(in srgb, var(--os-menu) 50%, transparent)";
}

/**
 * Liquid-glass surface for SRZA OS chrome (panel, menus, windows).
 * Uses @persian-caesar/liquid-glass with theme-aware tint.
 */
export function OsGlass({
  children,
  className = "",
  style,
  variant = "menu",
  borderRadius,
  as = "div",
}: OsGlassProps) {
  const theme = useSettingsStore((s) => s.theme);
  const cfg = VARIANT[variant];
  const radius = borderRadius ?? cfg.radius;

  return (
    <LiquidGlass
      as={as}
      borderRadius={radius}
      blur={cfg.blur}
      contrast={cfg.contrast}
      brightness={cfg.brightness}
      saturation={cfg.saturation}
      shadowIntensity={cfg.shadowIntensity}
      displacementScale={cfg.displacementScale}
      elasticity={cfg.elasticity}
      className={className}
      style={{
        background: tint(theme, variant),
        borderColor: "var(--os-border)",
        ...style,
      }}
    >
      {children}
    </LiquidGlass>
  );
}
