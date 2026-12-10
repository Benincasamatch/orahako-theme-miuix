import {
  deriveMiuixAccentTokens,
  formatDynamicSwatchColor,
  isDynamicColorSeed,
  type DynamicColorSeed,
} from "./dynamic-color"

/** MIUIX-inspired surface and control color roles. */
export interface MiuixColorScheme {
  surface: string
  onSurface: string
  onSurfaceSecondary: string
  onSurfaceVariant: string
  surfaceContainer: string
  onSurfaceContainer: string
  surfaceContainerHigh: string
  onSurfaceContainerHigh: string
  surfaceContainerHighest: string
  onSurfaceContainerHighest: string
  surfaceContainerLow: string
  onSurfaceContainerLow: string
  primary: string
  onPrimary: string
  primaryContainer: string
  onPrimaryContainer: string
  secondary: string
  onSecondary: string
  secondaryContainer: string
  onSecondaryContainer: string
  tertiary: string
  onTertiary: string
  tertiaryContainer: string
  onTertiaryContainer: string
  error: string
  onError: string
  errorContainer: string
  onErrorContainer: string
  success: string
  onSuccess: string
  warning: string
  onWarning: string
  info: string
  onInfo: string
  dividerLine: string
  outline: string
  outlineVariant: string
  disabledPrimary: string
  disabledOnPrimary: string
  controlActive: string
  controlInactive: string
  windowDimming: string
  scrim: string
  shadow: string
  ripple: string
  focusRing: string
  textPrimary: string
  textSecondary: string
  textTertiary: string
  iconPrimary: string
  iconSecondary: string
  sliderKeyPointForeground: string
  surfaceTint: string
}

export const MIUIX_COLOR_KEYS = [
  "surface",
  "onSurface",
  "onSurfaceSecondary",
  "onSurfaceVariant",
  "surfaceContainer",
  "onSurfaceContainer",
  "surfaceContainerHigh",
  "onSurfaceContainerHigh",
  "surfaceContainerHighest",
  "onSurfaceContainerHighest",
  "surfaceContainerLow",
  "onSurfaceContainerLow",
  "primary",
  "onPrimary",
  "primaryContainer",
  "onPrimaryContainer",
  "secondary",
  "onSecondary",
  "secondaryContainer",
  "onSecondaryContainer",
  "tertiary",
  "onTertiary",
  "tertiaryContainer",
  "onTertiaryContainer",
  "error",
  "onError",
  "errorContainer",
  "onErrorContainer",
  "success",
  "onSuccess",
  "warning",
  "onWarning",
  "info",
  "onInfo",
  "dividerLine",
  "outline",
  "outlineVariant",
  "disabledPrimary",
  "disabledOnPrimary",
  "controlActive",
  "controlInactive",
  "windowDimming",
  "scrim",
  "shadow",
  "ripple",
  "focusRing",
  "textPrimary",
  "textSecondary",
  "textTertiary",
  "iconPrimary",
  "iconSecondary",
  "sliderKeyPointForeground",
  "surfaceTint",
] as const satisfies ReadonlyArray<keyof MiuixColorScheme>

export type MiuixColorKey = (typeof MIUIX_COLOR_KEYS)[number]

export const MIUIX_LIGHT_COLORS: MiuixColorScheme = {
  surface: "#f2f4f8",
  onSurface: "#000000",
  onSurfaceSecondary: "#00000099",
  onSurfaceVariant: "#0000008c",
  surfaceContainer: "#ffffff",
  onSurfaceContainer: "#000000",
  surfaceContainerHigh: "#eaedf3",
  onSurfaceContainerHigh: "#000000",
  surfaceContainerHighest: "#dfe4ec",
  onSurfaceContainerHighest: "#000000",
  surfaceContainerLow: "#f7f8fb",
  onSurfaceContainerLow: "#000000",
  primary: "#3482ff",
  onPrimary: "#ffffff",
  primaryContainer: "#e5efff",
  onPrimaryContainer: "#0a4aa6",
  secondary: "#e8ecf2",
  onSecondary: "#000000",
  secondaryContainer: "#eef1f6",
  onSecondaryContainer: "#000000",
  tertiary: "#3482ff",
  onTertiary: "#ffffff",
  tertiaryContainer: "#eaf2ff",
  onTertiaryContainer: "#0a4aa6",
  error: "#e94634",
  onError: "#ffffff",
  errorContainer: "#ffe9e6",
  onErrorContainer: "#a52315",
  success: "#22a45d",
  onSuccess: "#ffffff",
  warning: "#e59600",
  onWarning: "#000000",
  info: "#3482ff",
  onInfo: "#ffffff",
  dividerLine: "#e5e8ef",
  outline: "#d5dae3",
  outlineVariant: "#e8ecf2",
  disabledPrimary: "#3482ff4d",
  disabledOnPrimary: "#ffffff99",
  controlActive: "#3482ff",
  controlInactive: "#cdd2dc",
  windowDimming: "rgba(0, 0, 0, 0.3)",
  scrim: "rgba(0, 0, 0, 0.45)",
  shadow: "rgba(15, 23, 42, 0.06)",
  ripple: "rgba(52, 130, 255, 0.12)",
  focusRing: "rgba(52, 130, 255, 0.45)",
  textPrimary: "#000000",
  textSecondary: "#00000099",
  textTertiary: "#00000066",
  iconPrimary: "#000000cc",
  iconSecondary: "#00000080",
  sliderKeyPointForeground: "#ffffff",
  surfaceTint: "rgba(52, 130, 255, 0.06)",
}

export const MIUIX_DARK_COLORS: MiuixColorScheme = {
  surface: "#000000",
  onSurface: "#f2f2f2",
  onSurfaceSecondary: "#ffffff99",
  onSurfaceVariant: "#ffffff8c",
  surfaceContainer: "#1c1c1e",
  onSurfaceContainer: "#f2f2f2",
  surfaceContainerHigh: "#262629",
  onSurfaceContainerHigh: "#f2f2f2",
  surfaceContainerHighest: "#303034",
  onSurfaceContainerHighest: "#f2f2f2",
  surfaceContainerLow: "#141416",
  onSurfaceContainerLow: "#f2f2f2",
  primary: "#277af7",
  onPrimary: "#ffffff",
  primaryContainer: "#192d4d",
  onPrimaryContainer: "#c7dcff",
  secondary: "#2c2c30",
  onSecondary: "#f2f2f2",
  secondaryContainer: "#262629",
  onSecondaryContainer: "#f2f2f2",
  tertiary: "#277af7",
  onTertiary: "#ffffff",
  tertiaryContainer: "#1e2e47",
  onTertiaryContainer: "#7eb6ff",
  error: "#f12522",
  onError: "#ffffff",
  errorContainer: "#4a1a16",
  onErrorContainer: "#ffb4ab",
  success: "#4cc47e",
  onSuccess: "#ffffff",
  warning: "#f0b429",
  onWarning: "#291a00",
  info: "#277af7",
  onInfo: "#ffffff",
  dividerLine: "#2e2e32",
  outline: "#3c3c42",
  outlineVariant: "#2c2c30",
  disabledPrimary: "#277af766",
  disabledOnPrimary: "#ffffff80",
  controlActive: "#277af7",
  controlInactive: "#3e3e44",
  windowDimming: "rgba(0, 0, 0, 0.6)",
  scrim: "rgba(0, 0, 0, 0.65)",
  shadow: "rgba(0, 0, 0, 0.45)",
  ripple: "rgba(71, 136, 255, 0.22)",
  focusRing: "rgba(71, 136, 255, 0.55)",
  textPrimary: "#f2f2f2",
  textSecondary: "#ffffff99",
  textTertiary: "#ffffff66",
  iconPrimary: "#ffffffcc",
  iconSecondary: "#ffffff80",
  sliderKeyPointForeground: "#ffffff",
  surfaceTint: "rgba(71, 136, 255, 0.1)",
}

export const MIUIX_SCHEDULE_LIGHT = [
  "#d5e5ff",
  "#d8eedb",
  "#fff0cb",
  "#ffe0d9",
  "#e6ddff",
  "#d0eee8",
  "#f8dce8",
  "#e9e0d3",
] as const

export const MIUIX_SCHEDULE_DARK = [
  "#242d3b",
  "#243329",
  "#343023",
  "#352723",
  "#2e283b",
  "#22332f",
  "#352731",
  "#302b25",
] as const

export const MIUIX_CHART_COLORS = [
  "var(--m-color-primary)",
  "var(--m-color-success)",
  "var(--m-color-warning)",
  "var(--m-color-error)",
  "var(--m-color-tertiary)",
] as const

export interface MiuixTextStyle {
  readonly size: number
  readonly lineHeight: number
  readonly weight: number
  readonly letterSpacing?: string
}

/** Typography roles; keys become `--m-text-<kebab>` custom properties. */
export const MIUIX_TEXT_STYLES = {
  displayLarge: { size: 57, lineHeight: 64, weight: 400 },
  displayMedium: { size: 45, lineHeight: 52, weight: 400 },
  displaySmall: { size: 36, lineHeight: 44, weight: 400 },
  titleLarge: { size: 32, lineHeight: 40, weight: 700 },
  titleMedium: { size: 22, lineHeight: 28, weight: 700 },
  titleSmall: { size: 18, lineHeight: 24, weight: 600 },
  bodyLarge: { size: 17, lineHeight: 24, weight: 400 },
  bodyMedium: { size: 15, lineHeight: 22, weight: 400 },
  bodySmall: { size: 13, lineHeight: 18, weight: 400 },
  labelLarge: { size: 15, lineHeight: 20, weight: 500 },
  labelMedium: { size: 13, lineHeight: 18, weight: 500 },
  labelSmall: { size: 11, lineHeight: 16, weight: 500 },
  caption: { size: 12, lineHeight: 16, weight: 400 },
  overline: { size: 11, lineHeight: 16, weight: 600, letterSpacing: "0.08em" },
} as const satisfies Record<string, MiuixTextStyle>

export type MiuixTextStyleName = keyof typeof MIUIX_TEXT_STYLES

export const MIUIX_TEXT_STYLE_NAMES = Object.keys(MIUIX_TEXT_STYLES) as MiuixTextStyleName[]

export interface MiuixAccentPreset {
  readonly id: string
  readonly name: string
  readonly hex: string
}

export const MIUIX_ACCENT_PRESETS = [
  { id: "pengpai-blue", name: "澎湃蓝", hex: "#3482ff" },
  { id: "xiaomi-orange", name: "小米橙", hex: "#ff6900" },
  { id: "turquoise", name: "松石青", hex: "#00a88f" },
  { id: "nebula-violet", name: "星云紫", hex: "#7c5cff" },
  { id: "scarlet", name: "绯红", hex: "#e94634" },
  { id: "amber-gold", name: "琥珀金", hex: "#e59600" },
  { id: "sakura-pink", name: "樱花粉", hex: "#e8568a" },
] as const satisfies ReadonlyArray<MiuixAccentPreset>

export type MiuixCardStyle = "solid" | "translucent" | "glass"
export type MiuixTokenScope = "shell" | "theme" | "settings"

export interface MiuixTokenOptions {
  readonly scope?: MiuixTokenScope
  readonly accentSeed?: DynamicColorSeed | null
  /** Keep the host `--primary` family untouched (adaptive/monet themes). */
  readonly preserveHostPrimary?: boolean
  readonly radiusBasePx?: number
  readonly cardStyle?: MiuixCardStyle
  /** 50..100, matching the shell's card opacity preference. */
  readonly cardOpacity?: number
  readonly skipCardBackdropBlur?: boolean
  readonly blurEnabled?: boolean
  readonly surfaceTintMode?: "pure" | "tinted"
}

export const MIUIX_DEFAULT_RADIUS_PX = 16

const LIGHT_SELECTORS: Record<MiuixTokenScope, string> = {
  shell: 'html[data-orahako-shell="miuix"]',
  settings: "[data-miuix-settings-root]",
  theme: ":root",
}

const DARK_SELECTORS: Record<MiuixTokenScope, string> = {
  shell: 'html[data-orahako-shell="miuix"].dark',
  settings: '.dark [data-miuix-settings-root]:not([data-dark="false"]), [data-miuix-settings-root][data-dark="true"]',
  theme: ".dark",
}

export function shellSelector(scope: MiuixTokenScope, dark = false): string {
  return dark ? DARK_SELECTORS[scope] : LIGHT_SELECTORS[scope]
}

export function shellPrefix(scope: MiuixTokenScope): string {
  return scope === "theme" ? "" : `${LIGHT_SELECTORS[scope]} `
}

export function kebabCase(value: string): string {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function applyAccent(
  base: MiuixColorScheme,
  seed: DynamicColorSeed | null | undefined,
  colorMode: "light" | "dark"
): MiuixColorScheme {
  if (!seed || !isDynamicColorSeed(seed)) return base
  const accent = deriveMiuixAccentTokens(seed, colorMode)
  return {
    ...base,
    primary: accent.primary,
    onPrimary: accent.onPrimary,
    primaryContainer: accent.primaryContainer,
    onPrimaryContainer: accent.onPrimaryContainer,
    tertiary: accent.primary,
    onTertiary: accent.onPrimary,
    tertiaryContainer: accent.tertiaryContainer,
    onTertiaryContainer: accent.onTertiaryContainer,
    info: accent.primary,
    onInfo: accent.onPrimary,
    disabledPrimary: accent.disabledPrimary,
    disabledOnPrimary: `${accent.onPrimary}${colorMode === "light" ? "99" : "80"}`,
    controlActive: accent.primary,
    ripple: `${accent.primary}${colorMode === "light" ? "1f" : "38"}`,
    focusRing: `${accent.primary}${colorMode === "light" ? "73" : "8c"}`,
    sliderKeyPointForeground: accent.sliderKeyPointForeground,
    surfaceTint: `${accent.primary}${colorMode === "light" ? "0f" : "1a"}`,
  }
}

function colorDeclarations(palette: MiuixColorScheme, options: MiuixTokenOptions): string {
  const hostAccent: Partial<Record<MiuixColorKey, string>> = options.preserveHostPrimary ? {
    primary: "var(--primary)",
    onPrimary: "var(--primary-foreground)",
    primaryContainer: "var(--accent)",
    onPrimaryContainer: "var(--accent-foreground)",
    tertiary: "var(--primary)",
    onTertiary: "var(--primary-foreground)",
    tertiaryContainer: "color-mix(in srgb, var(--primary) 12%, var(--card))",
    onTertiaryContainer: "var(--primary)",
    info: "var(--primary)",
    onInfo: "var(--primary-foreground)",
    disabledPrimary: "color-mix(in srgb, var(--primary) 30%, transparent)",
    disabledOnPrimary: "color-mix(in srgb, var(--primary-foreground) 60%, transparent)",
    controlActive: "var(--primary)",
    ripple: "color-mix(in srgb, var(--primary) 12%, transparent)",
    focusRing: "var(--ring)",
    sliderKeyPointForeground: "#ffffff",
    surfaceTint: "color-mix(in srgb, var(--primary) 6%, transparent)",
  } : {}
  return MIUIX_COLOR_KEYS.map((key) => {
    let color = hostAccent[key] ?? palette[key]
    if (options.surfaceTintMode === "tinted" && key.startsWith("surface") && key !== "surfaceTint") {
      color = `color-mix(in srgb, ${color} 96%, ${hostAccent.primary ?? palette.primary})`
    }
    return `--m-color-${kebabCase(key)}: ${color};`
  }).join("\n")
}

function textDeclarations(): string {
  const declarations: string[] = []
  for (const [name, style] of Object.entries(MIUIX_TEXT_STYLES) as Array<[string, MiuixTextStyle]>) {
    const key = kebabCase(name)
    declarations.push(`--m-text-${key}-size: ${style.size}px;`)
    declarations.push(`--m-text-${key}-line-height: ${style.lineHeight}px;`)
    declarations.push(`--m-text-${key}-weight: ${style.weight};`)
    if (style.letterSpacing) declarations.push(`--m-text-${key}-letter-spacing: ${style.letterSpacing};`)
  }
  return declarations.join("\n")
}

function textClasses(prefix: string): string {
  return (Object.entries(MIUIX_TEXT_STYLES) as Array<[string, MiuixTextStyle]>)
    .map(([name, style]) => {
      const key = kebabCase(name)
      const spacing = style.letterSpacing ? `letter-spacing: ${style.letterSpacing};` : ""
      return `${prefix}.m-text-${key} { font-size: var(--m-text-${key}-size); line-height: var(--m-text-${key}-line-height); font-weight: var(--m-text-${key}-weight); ${spacing} }`
    })
    .join("\n")
}

function hostDeclarations(palette: MiuixColorScheme, options: MiuixTokenOptions): string {
  const radius = options.radiusBasePx ?? MIUIX_DEFAULT_RADIUS_PX
  const surface = (key: MiuixColorKey) => `var(--m-color-${kebabCase(key)})`
  return [
    `--background: ${surface("surface")};`,
    `--foreground: ${palette.onSurface};`,
    `--card: ${surface("surfaceContainer")};`,
    `--card-foreground: ${palette.onSurfaceContainer};`,
    `--popover: ${surface("surfaceContainerHigh")};`,
    `--popover-foreground: ${palette.onSurfaceContainerHigh};`,
    options.preserveHostPrimary ? "" : `--primary: ${palette.primary};`,
    options.preserveHostPrimary ? "" : `--primary-foreground: ${palette.onPrimary};`,
    `--secondary: ${surface("surfaceContainerHigh")};`,
    `--secondary-foreground: ${palette.onSurface};`,
    `--muted: ${surface("surfaceContainerHigh")};`,
    `--muted-foreground: ${palette.onSurfaceVariant};`,
    options.preserveHostPrimary ? "" : `--accent: ${palette.tertiaryContainer};`,
    options.preserveHostPrimary ? "" : `--accent-foreground: ${palette.onTertiaryContainer};`,
    `--destructive: ${palette.error};`,
    `--destructive-foreground: ${palette.onError};`,
    `--border: ${palette.dividerLine};`,
    `--input: ${palette.outline};`,
    options.preserveHostPrimary ? "" : `--ring: ${palette.focusRing};`,
    `--radius: ${radius}px;`,
    `--m-radius-xs: ${Math.round(radius * 0.5)}px;`,
    `--m-radius-sm: ${Math.round(radius * 0.75)}px;`,
    `--m-radius-md: ${radius}px;`,
    `--m-radius-lg: ${Math.round(radius * 1.25)}px;`,
    `--m-radius-xl: ${Math.round(radius * 1.75)}px;`,
    `--m-radius-full: 9999px;`,
    `--sidebar: ${surface("surfaceContainerLow")};`,
    `--sidebar-foreground: ${palette.onSurface};`,
    options.preserveHostPrimary ? "" : `--sidebar-primary: ${palette.primary};`,
    options.preserveHostPrimary ? "" : `--sidebar-primary-foreground: ${palette.onPrimary};`,
    options.preserveHostPrimary ? "" : `--sidebar-accent: ${palette.tertiaryContainer};`,
    options.preserveHostPrimary ? "" : `--sidebar-accent-foreground: ${palette.onTertiaryContainer};`,
    `--sidebar-border: ${palette.dividerLine};`,
    options.preserveHostPrimary ? "" : `--sidebar-ring: ${palette.focusRing};`,
  ]
    .filter(Boolean)
    .join("\n")
}

function scheduleDeclarations(colors: readonly string[]): string {
  return colors.map((color, index) => `--schedule-${index + 1}: ${color};`).join("\n")
}

function cardMaterialCss(selector: string, options: MiuixTokenOptions): string {
  const cardStyle = options.cardStyle ?? "solid"
  const opacity = clamp(options.cardOpacity ?? 88, 50, 100) / 100
  const translucent = cardStyle !== "solid" && options.blurEnabled !== false
  const glass = translucent && cardStyle === "glass" && !options.skipCardBackdropBlur
  const background = translucent
    ? `color-mix(in srgb, var(--card) calc(var(--card-bg-opacity, ${opacity}) * 100%), transparent)`
    : "var(--card)"
  const blur = glass ? "blur(18px) saturate(1.35)" : "none"
  const floating = ':is([data-slot="dialog-content"], [data-slot="drawer-content"], [data-slot="sheet-content"], [data-slot="popover-content"], [data-slot="dropdown-menu-content"], [data-slot="dropdown-menu-sub-content"], [data-slot="context-menu-content"], [data-slot="context-menu-sub-content"], [data-slot="select-content"], [data-slot="tooltip-content"], [data-slot="hover-card-content"], [role="dialog"], [role="menu"], [role="listbox"], [role="tooltip"], [data-sonner-toast])'
  const outsideFloating = `:not(${floating}, ${floating} *)`
  return `${selector} {
  --card-bg-opacity: ${translucent ? opacity : 1};
  --m-card-opacity: ${translucent ? opacity : 1};
}
${selector} .bg-card${outsideFloating},
${selector} [data-slot="card"]${outsideFloating} {
  background-color: ${background};
  backdrop-filter: ${blur};
  -webkit-backdrop-filter: ${blur};
}`
}

/**
 * Builds the MIUIX token layer. Shell scope targets the shell's own root
 * attribute; theme scope targets `:root`/`.dark` so the host ThemePage iframe
 * can render a faithful preview without shell DOM.
 */
export function buildMiuixTokensCss(options: MiuixTokenOptions = {}): string {
  const scope = options.scope ?? "shell"
  const light = applyAccent(MIUIX_LIGHT_COLORS, options.accentSeed, "light")
  const dark = applyAccent(MIUIX_DARK_COLORS, options.accentSeed, "dark")
  const radius = options.radiusBasePx ?? MIUIX_DEFAULT_RADIUS_PX
  const lightSelector = shellSelector(scope, false)
  const darkSelector = shellSelector(scope, true)
  const prefix = shellPrefix(scope)
  const base = `${lightSelector} {
  color-scheme: light;
  ${colorDeclarations(light, options)}
  ${hostDeclarations(light, options)}
  ${scheduleDeclarations(MIUIX_SCHEDULE_LIGHT)}
  --m-font-family: "MiSans", "MiSans VF", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  --m-font-mono: "MiSans Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --m-primary-gradient: linear-gradient(135deg, color-mix(in oklch, var(--m-color-primary) 92%, #ffffff), color-mix(in oklch, var(--m-color-primary) 88%, #000000));
  --m-shadow-card: none;
  --m-shadow-floating: 0 2px 6px rgba(15, 23, 42, 0.05), 0 16px 40px -18px rgba(15, 23, 42, 0.18);
  --m-shadow-window: 0 2px 8px rgba(15, 23, 42, 0.06), 0 24px 60px -20px rgba(15, 23, 42, 0.22);
  --m-ease-accelerate: cubic-bezier(0.4, 0, 1, 1);
  --m-ease-decelerate: cubic-bezier(0, 0, 0.2, 1);
  --m-ease-emphasized: cubic-bezier(0.2, 0, 0, 1);
  --m-ease-enter: cubic-bezier(0.22, 0.61, 0.36, 1);
  --m-ease-spring: cubic-bezier(0.34, 1.28, 0.64, 1);
  --m-duration-fast: 140ms;
  --m-duration-base: 220ms;
  --m-duration-slow: 340ms;
  --m-radius-base: ${radius}px;
  ${textDeclarations()}
  font-family: var(--m-font-family);
}
${darkSelector} {
  color-scheme: dark;
  ${colorDeclarations(dark, options)}
  ${hostDeclarations(dark, options)}
  ${scheduleDeclarations(MIUIX_SCHEDULE_DARK)}
  --m-shadow-floating: 0 2px 8px rgba(0, 0, 0, 0.4), 0 20px 48px -18px rgba(0, 0, 0, 0.72);
  --m-shadow-window: 0 4px 12px rgba(0, 0, 0, 0.45), 0 28px 68px -20px rgba(0, 0, 0, 0.82);
}
${textClasses(prefix)}
${scope === "shell" || scope === "settings" ? cardMaterialCss(lightSelector, options) : ""}
${scope === "shell" ? `html[data-orahako-shell="miuix"] { background-color: var(--m-color-surface); color: var(--m-color-on-surface); }
html[data-orahako-shell="miuix"] body { background-color: var(--m-color-surface); color: var(--m-color-on-surface); font-family: var(--m-font-family); font-feature-settings: "tnum" 1, "ss01" 1; font-synthesis: none; -webkit-font-smoothing: antialiased; }
html[data-orahako-shell="miuix"] ::selection { background-color: color-mix(in srgb, var(--m-color-primary) 24%, transparent); }` : scope === "settings" ? `[data-miuix-settings-root] { color: var(--m-color-on-surface); font-feature-settings: "tnum" 1, "ss01" 1; }
[data-miuix-settings-root] ::selection { background-color: color-mix(in srgb, var(--m-color-primary) 24%, transparent); }` : `::selection { background-color: color-mix(in srgb, var(--m-color-primary) 24%, transparent); }`}`

  return base
}

export function resolveAccentHex(
  accentMode: string,
  presetAccentHex: string,
  customAccentHex: string,
  backgroundSeed: DynamicColorSeed | null | undefined
): string {
  if (accentMode === "wallpaper" && backgroundSeed) {
    return formatDynamicSwatchColor(backgroundSeed)
  }
  if (accentMode === "custom") return customAccentHex
  return presetAccentHex
}
