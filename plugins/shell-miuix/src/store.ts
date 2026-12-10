import { defineStore, type ObservableSource } from "@orahako/sdk"
import {
  normalizeHexColor,
  normalizeDynamicColorSeed,
  parseHexToDynamicColorSeed,
  type DynamicColorSeed,
  type MiuixSliderStyle,
} from "@miuix/core"

export type { MiuixSliderStyle }

export type MiuixMobileNavStyle = "floating" | "classic"
export type MiuixNavLabelMode = "always" | "selected" | "icon-only"
export type MiuixSidebarMode = "expanded" | "rail"
export type MiuixSidebarStyle = "floating" | "docked"
export type MiuixPressFeedback = "sink" | "none"
export type MiuixPageTransition = "folme" | "fade" | "none"
export type MiuixSurfaceTintMode = "pure" | "tinted"
export type MiuixAccentMode = "host" | "preset" | "wallpaper" | "custom"
export type MiuixBackgroundStyle = "overlay" | "blur-overlay"
export type MiuixCardStyle = "solid" | "translucent" | "glass"

export const MIUIX_SIDEBAR_MIN_WIDTH = 216
export const MIUIX_SIDEBAR_MAX_WIDTH = 360
export const MIUIX_SIDEBAR_DEFAULT_WIDTH = 268
export const MIUIX_RADIUS_MIN_PX = 10
export const MIUIX_RADIUS_MAX_PX = 24
export const MIUIX_RADIUS_DEFAULT_PX = 16

export interface MiuixShellState {
  readonly mobileNavStyle: MiuixMobileNavStyle
  readonly mobileNavLabelMode: MiuixNavLabelMode
  readonly largeTitleEnabled: boolean
  readonly desktopSidebarMode: MiuixSidebarMode
  readonly sidebarStyle: MiuixSidebarStyle
  readonly sidebarWidth: number
  readonly radiusBasePx: number
  readonly ambientGlow: boolean
  readonly sliderStyle: MiuixSliderStyle
  readonly squircleEnabled: boolean
  readonly blurEnabled: boolean
  readonly pressFeedback: MiuixPressFeedback
  readonly pageTransition: MiuixPageTransition
  readonly surfaceTintMode: MiuixSurfaceTintMode
  readonly accentMode: MiuixAccentMode
  readonly presetAccentHex: string
  readonly customAccentHex: string
  readonly backgroundPalette: readonly DynamicColorSeed[]
  readonly backgroundSeedIndex: number
  readonly backgroundImage: string | null
  readonly backgroundStyle: MiuixBackgroundStyle
  readonly backgroundOverlayOpacity: number
  readonly backgroundBlurAmount: number
  readonly cardStyle: MiuixCardStyle
  readonly cardOpacity: number
  readonly hasAppliedInitialTheme: boolean
}

export const MIUIX_INITIAL_STATE: MiuixShellState = {
  mobileNavStyle: "floating",
  mobileNavLabelMode: "always",
  largeTitleEnabled: true,
  desktopSidebarMode: "expanded",
  sidebarStyle: "floating",
  sidebarWidth: MIUIX_SIDEBAR_DEFAULT_WIDTH,
  radiusBasePx: MIUIX_RADIUS_DEFAULT_PX,
  ambientGlow: true,
  sliderStyle: "capsule",
  squircleEnabled: true,
  blurEnabled: true,
  pressFeedback: "sink",
  pageTransition: "folme",
  surfaceTintMode: "pure",
  accentMode: "host",
  presetAccentHex: "#3482ff",
  customAccentHex: "#3482ff",
  backgroundPalette: [],
  backgroundSeedIndex: 0,
  backgroundImage: null,
  backgroundStyle: "overlay",
  backgroundOverlayOpacity: 72,
  backgroundBlurAmount: 18,
  cardStyle: "solid",
  cardOpacity: 88,
  hasAppliedInitialTheme: false,
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function normalizePalette(value: unknown): DynamicColorSeed[] {
  if (!Array.isArray(value)) return []
  return value.filter((seed): seed is DynamicColorSeed =>
    typeof seed === "object" && seed !== null &&
    Number.isFinite(seed.h) && Number.isFinite(seed.c) && seed.c > 0,
  ).slice(0, 4).map(normalizeDynamicColorSeed)
}

function migratePreferences(value: unknown, version = 1): MiuixShellState {
  const persisted = typeof value === "object" && value !== null
    ? value as Record<string, unknown>
    : {}
  const state = { ...MIUIX_INITIAL_STATE }
  const choices = {
    mobileNavStyle: ["floating", "classic"],
    mobileNavLabelMode: ["always", "selected", "icon-only"],
    desktopSidebarMode: ["expanded", "rail"],
    sidebarStyle: ["floating", "docked"],
    sliderStyle: ["capsule", "line"],
    pressFeedback: ["sink", "none"],
    pageTransition: ["folme", "fade", "none"],
    surfaceTintMode: ["pure", "tinted"],
    accentMode: ["host", "preset", "wallpaper", "custom"],
    backgroundStyle: ["overlay", "blur-overlay"],
    cardStyle: ["solid", "translucent", "glass"],
  } as const
  for (const key of Object.keys(choices) as (keyof typeof choices)[]) {
    const candidate = persisted[key]
    if (typeof candidate === "string" && (choices[key] as readonly string[]).includes(candidate)) {
      Object.assign(state, { [key]: candidate })
    }
  }
  for (const key of ["largeTitleEnabled", "ambientGlow", "squircleEnabled", "blurEnabled", "hasAppliedInitialTheme"] as const) {
    if (typeof persisted[key] === "boolean") state[key] = persisted[key]
  }
  for (const [key, min, max] of [
    ["sidebarWidth", MIUIX_SIDEBAR_MIN_WIDTH, MIUIX_SIDEBAR_MAX_WIDTH],
    ["radiusBasePx", MIUIX_RADIUS_MIN_PX, MIUIX_RADIUS_MAX_PX],
    ["backgroundOverlayOpacity", 0, 100],
    ["backgroundBlurAmount", 0, 50],
    ["cardOpacity", 50, 100],
  ] as const) {
    const candidate = persisted[key]
    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      state[key] = Math.round(clamp(candidate, min, max))
    }
  }
  for (const key of ["presetAccentHex", "customAccentHex"] as const) {
    const candidate = persisted[key]
    if (typeof candidate === "string") state[key] = normalizeHexColor(candidate) ?? state[key]
  }
  if (version < 3 && state.accentMode === "preset" && state.presetAccentHex === MIUIX_INITIAL_STATE.presetAccentHex) {
    state.accentMode = "host"
  }
  const token = persisted.backgroundImage
  state.backgroundImage = typeof token === "string" && token.length > 0 ? token : null
  state.backgroundPalette = normalizePalette(persisted.backgroundPalette)
  const index = persisted.backgroundSeedIndex
  if (typeof index === "number" && Number.isFinite(index)) {
    state.backgroundSeedIndex = clamp(Math.round(index), 0, Math.max(0, state.backgroundPalette.length - 1))
  }
  return state
}

export const miuixShellStore = defineStore({
  init: (): MiuixShellState => MIUIX_INITIAL_STATE,
  persist: {
    key: "miuix-shell-preferences",
    mode: "local",
    version: 3,
    migrate: migratePreferences,
  },
  actions: {
    setMobileNavStyle(ctx, style: MiuixMobileNavStyle) {
      ctx.set((prev) => ({ ...prev, mobileNavStyle: style }))
    },
    setMobileNavLabelMode(ctx, mode: MiuixNavLabelMode) {
      ctx.set((prev) => ({ ...prev, mobileNavLabelMode: mode }))
    },
    setLargeTitleEnabled(ctx, enabled: boolean) {
      ctx.set((prev) => ({ ...prev, largeTitleEnabled: enabled }))
    },
    setDesktopSidebarMode(ctx, mode: MiuixSidebarMode) {
      ctx.set((prev) => ({ ...prev, desktopSidebarMode: mode }))
    },
    setSidebarStyle(ctx, style: MiuixSidebarStyle) {
      ctx.set((prev) => ({ ...prev, sidebarStyle: style }))
    },
    setSidebarWidth(ctx, width: number) {
      if (!Number.isFinite(width)) return
      ctx.set((prev) => ({
        ...prev,
        sidebarWidth: Math.round(clamp(width, MIUIX_SIDEBAR_MIN_WIDTH, MIUIX_SIDEBAR_MAX_WIDTH)),
      }))
    },
    setRadiusBasePx(ctx, radius: number) {
      if (!Number.isFinite(radius)) return
      ctx.set((prev) => ({
        ...prev,
        radiusBasePx: Math.round(clamp(radius, MIUIX_RADIUS_MIN_PX, MIUIX_RADIUS_MAX_PX)),
      }))
    },
    setAmbientGlow(ctx, enabled: boolean) {
      ctx.set((prev) => ({ ...prev, ambientGlow: enabled }))
    },
    setSliderStyle(ctx, style: MiuixSliderStyle) {
      ctx.set((prev) => ({ ...prev, sliderStyle: style }))
    },
    setSquircleEnabled(ctx, enabled: boolean) {
      ctx.set((prev) => ({ ...prev, squircleEnabled: enabled }))
    },
    setBlurEnabled(ctx, enabled: boolean) {
      ctx.set((prev) => ({ ...prev, blurEnabled: enabled }))
    },
    setPressFeedback(ctx, feedback: MiuixPressFeedback) {
      ctx.set((prev) => ({ ...prev, pressFeedback: feedback }))
    },
    setPageTransition(ctx, transition: MiuixPageTransition) {
      ctx.set((prev) => ({ ...prev, pageTransition: transition }))
    },
    setSurfaceTintMode(ctx, mode: MiuixSurfaceTintMode) {
      ctx.set((prev) => ({ ...prev, surfaceTintMode: mode }))
    },
    setAccentMode(ctx, mode: MiuixAccentMode) {
      ctx.set((prev) => ({ ...prev, accentMode: mode }))
    },
    setPresetAccentHex(ctx, hex: string) {
      const normalized = normalizeHexColor(hex)
      if (!normalized) return
      ctx.set((prev) => ({ ...prev, presetAccentHex: normalized }))
    },
    setCustomAccentHex(ctx, hex: string) {
      const normalized = normalizeHexColor(hex)
      if (!normalized) return
      ctx.set((prev) => ({ ...prev, customAccentHex: normalized }))
    },
    setBackgroundPalette(ctx, palette: readonly DynamicColorSeed[]) {
      ctx.set((prev) => ({
        ...prev,
        backgroundPalette: normalizePalette(palette),
        backgroundSeedIndex: 0,
      }))
    },
    setBackgroundSeedIndex(ctx, index: number) {
      if (!Number.isFinite(index)) return
      ctx.set((prev) => ({
        ...prev,
        backgroundSeedIndex: clamp(Math.round(index), 0, Math.max(0, prev.backgroundPalette.length - 1)),
      }))
    },
    setBackgroundImage(ctx, token: string | null) {
      ctx.set((prev) => ({
        ...prev,
        backgroundImage: token || null,
        ...(token ? {} : { backgroundPalette: [], backgroundSeedIndex: 0 }),
      }))
    },
    setBackgroundStyle(ctx, style: MiuixBackgroundStyle) {
      ctx.set((prev) => ({ ...prev, backgroundStyle: style }))
    },
    setBackgroundOverlayOpacity(ctx, opacity: number) {
      if (!Number.isFinite(opacity)) return
      ctx.set((prev) => ({
        ...prev,
        backgroundOverlayOpacity: Math.round(clamp(opacity, 0, 100)),
      }))
    },
    setBackgroundBlurAmount(ctx, amount: number) {
      if (!Number.isFinite(amount)) return
      ctx.set((prev) => ({
        ...prev,
        backgroundBlurAmount: Math.round(clamp(amount, 0, 50)),
      }))
    },
    setCardStyle(ctx, style: MiuixCardStyle) {
      ctx.set((prev) => ({ ...prev, cardStyle: style }))
    },
    setCardOpacity(ctx, opacity: number) {
      if (!Number.isFinite(opacity)) return
      ctx.set((prev) => ({ ...prev, cardOpacity: Math.round(clamp(opacity, 50, 100)) }))
    },
    setHasAppliedInitialTheme(ctx, applied: boolean) {
      ctx.set((prev) => ({ ...prev, hasAppliedInitialTheme: applied }))
    },
    resetToDefaults(ctx) {
      ctx.set((prev) => ({
        ...MIUIX_INITIAL_STATE,
        hasAppliedInitialTheme: prev.hasAppliedInitialTheme,
        backgroundImage: prev.backgroundImage,
        backgroundPalette: prev.backgroundPalette,
        backgroundSeedIndex: prev.backgroundSeedIndex,
      }))
    },
  },
})

export interface MiuixShellStoreActions {
  setMobileNavStyle(style: MiuixMobileNavStyle): void
  setMobileNavLabelMode(mode: MiuixNavLabelMode): void
  setLargeTitleEnabled(enabled: boolean): void
  setDesktopSidebarMode(mode: MiuixSidebarMode): void
  setSidebarStyle(style: MiuixSidebarStyle): void
  setSidebarWidth(width: number): void
  setRadiusBasePx(radius: number): void
  setAmbientGlow(enabled: boolean): void
  setSliderStyle(style: MiuixSliderStyle): void
  setSquircleEnabled(enabled: boolean): void
  setBlurEnabled(enabled: boolean): void
  setPressFeedback(feedback: MiuixPressFeedback): void
  setPageTransition(transition: MiuixPageTransition): void
  setSurfaceTintMode(mode: MiuixSurfaceTintMode): void
  setAccentMode(mode: MiuixAccentMode): void
  setPresetAccentHex(hex: string): void
  setCustomAccentHex(hex: string): void
  setBackgroundPalette(palette: readonly DynamicColorSeed[]): void
  setBackgroundSeedIndex(index: number): void
  setBackgroundImage(token: string | null): void
  setBackgroundStyle(style: MiuixBackgroundStyle): void
  setBackgroundOverlayOpacity(opacity: number): void
  setBackgroundBlurAmount(amount: number): void
  setCardStyle(style: MiuixCardStyle): void
  setCardOpacity(opacity: number): void
  setHasAppliedInitialTheme(applied: boolean): void
  resetToDefaults(): void
}

export interface MiuixShellStoreInstance {
  readonly source: ObservableSource<MiuixShellState>
  readonly hydrated: ObservableSource<boolean>
  readonly actions: MiuixShellStoreActions
  dispose(): void
}

export function activeBackgroundSeed(state: MiuixShellState): DynamicColorSeed | undefined {
  if (state.backgroundPalette.length === 0) return undefined
  const index = Number.isFinite(state.backgroundSeedIndex)
    ? clamp(Math.round(state.backgroundSeedIndex), 0, state.backgroundPalette.length - 1)
    : 0
  return state.backgroundPalette[index]
}

export function resolveAccentSeed(state: MiuixShellState): DynamicColorSeed | null {
  if (state.accentMode === "host") return null
  if (state.accentMode === "custom") return parseHexToDynamicColorSeed(state.customAccentHex)
  if (state.accentMode === "wallpaper") return activeBackgroundSeed(state) ?? null
  return parseHexToDynamicColorSeed(state.presetAccentHex)
}
