import {
  buildMiuixPrimitivesSkinCss,
  buildMiuixTokensCss,
  parseHexToDynamicColorSeed,
  type MiuixTokenScope,
} from "@miuix/core"
import { createContext, useContext } from "react"

import { resolveAccentSeed, type MiuixShellState } from "./store"

export const MiuixShellStyleContext = createContext(false)

/** Returns true when rendered inside an active MiuixShell that already supplies shell tokens and styles. */
export function useInMiuixShell(): boolean {
  return useContext(MiuixShellStyleContext)
}

/** Builds MIUIX token and primitive-skin CSS for either the full shell or a standalone settings subtree. */
export function buildMiuixScopedStyles(
  state: MiuixShellState,
  backgroundUrl: string | null,
  scope: Extract<MiuixTokenScope, "shell" | "settings">,
): { readonly tokensCss: string; readonly skinCss: string } {
  const preserveHostPrimary = state.accentMode === "host"
  const skipCardBackdropBlur = state.backgroundStyle === "blur-overlay" && Boolean(backgroundUrl)
  const accentSeed = resolveAccentSeed(state) ?? parseHexToDynamicColorSeed(state.presetAccentHex)
  const tokensCss = buildMiuixTokensCss({
    scope,
    preserveHostPrimary,
    accentSeed:
      preserveHostPrimary || (state.accentMode === "preset" && state.presetAccentHex === "#3482ff")
        ? undefined
        : accentSeed,
    radiusBasePx: state.radiusBasePx,
    cardStyle: state.cardStyle,
    cardOpacity: state.cardOpacity,
    blurEnabled: state.blurEnabled,
    surfaceTintMode: state.surfaceTintMode,
    skipCardBackdropBlur,
  })
  const skinCss = buildMiuixPrimitivesSkinCss({
    scope,
    radiusBasePx: state.radiusBasePx,
    squircleEnabled: state.squircleEnabled,
    blurEnabled: state.blurEnabled,
    pressFeedback: state.pressFeedback,
    sliderStyle: state.sliderStyle,
  })
  return { tokensCss, skinCss }
}
