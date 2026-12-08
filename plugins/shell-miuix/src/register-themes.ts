import type { PluginUIService } from "@orahako/sdk"
import {
  MIUIX_ACCENT_PRESETS,
  buildMiuixPrimitivesSkinCss,
  buildMiuixTokensCss,
  parseHexToDynamicColorSeed,
} from "@miuix/core"

export const MIUIX_PLUGIN_ID = "community.shell.miuix"
export const MIUIX_CUSTOM_THEME_ID = "custom"

/** Builds the canonical host theme key for a MIUIX preset or custom theme id. */
export function formatMiuixThemeId(presetId: string): string {
  return `${MIUIX_PLUGIN_ID}:${presetId}`
}

/** Builds standalone theme CSS (`:root`/`.dark`) for any MIUIX accent hex. */
export function buildMiuixThemeCss(hex?: string): string {
  const skinCss = buildMiuixPrimitivesSkinCss({ scope: "theme" })
  const seed = hex ? parseHexToDynamicColorSeed(hex) : undefined
  const tokensCss = buildMiuixTokensCss(
    seed ? { scope: "theme", accentSeed: seed } : { scope: "theme" },
  )
  return `${tokensCss}\n${skinCss}`
}

/** Registers every MIUIX accent preset as a standalone theme for any theme-capable shell. */
export function registerMiuixThemes(ui: PluginUIService): () => void {
  const disposers = MIUIX_ACCENT_PRESETS.map((preset) =>
    ui.registerTheme({
      id: preset.id,
      name: `MIUIX · ${preset.name}`,
      css: buildMiuixThemeCss(preset.id === "pengpai-blue" ? undefined : preset.hex),
    }),
  )
  return () => {
    for (const dispose of disposers) dispose()
  }
}

/** Registers the user's custom accent color as a selectable host theme. */
export function registerMiuixCustomTheme(ui: PluginUIService, hex: string, name = "MIUIX · 自定义"): () => void {
  return ui.registerTheme({
    id: MIUIX_CUSTOM_THEME_ID,
    name,
    css: buildMiuixThemeCss(hex),
  })
}
