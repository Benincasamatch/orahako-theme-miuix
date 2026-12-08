import {
  deriveMiuixAccentTokens,
  MIUIX_ACCENT_PRESETS,
  MIUIX_DARK_COLORS,
  MIUIX_LIGHT_COLORS,
  normalizeHexColor,
  parseHexToDynamicColorSeed,
} from "@miuix/core"
import type { PluginThemeContribution, Translator } from "@orahako/sdk"
import { Button } from "@orahako/ui-primitives"
import { Check, Pipette } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type { CSSProperties } from "react"

import { CustomAccentControls } from "./custom-accent-controls"
import type { miuixShellDictionary } from "../dictionary"
import { formatMiuixThemeId, MIUIX_CUSTOM_THEME_ID, MIUIX_PLUGIN_ID } from "../register-themes"

export type ThemePickerSelection =
  | { readonly kind: "default" }
  | { readonly kind: "theme"; readonly qualifiedId: string }
  | { readonly kind: "custom"; readonly hex: string }

export interface ThemePickerConfirmPayload {
  readonly themeId?: string
  readonly presetHex?: string
  readonly customHex?: string
}

export interface MiuixThemePickerViewProps {
  readonly themes: readonly PluginThemeContribution[]
  readonly activeThemeId?: string
  readonly customAccentHex: string
  readonly isDark: boolean
  readonly t: Translator<typeof miuixShellDictionary>
  readonly onConfirmTheme: (payload: ThemePickerConfirmPayload) => void
}

interface PreviewVars {
  readonly bg: string
  readonly fg: string
  readonly card: string
  readonly cardFg: string
  readonly primary: string
  readonly primaryFg: string
  readonly secondary: string
  readonly secondaryFg: string
  readonly mutedFg: string
  readonly border: string
  readonly radius: string
  readonly externalCss?: string
}

function selectionKey(selection: ThemePickerSelection): string {
  if (selection.kind === "default") return "default"
  if (selection.kind === "custom") return `custom:${selection.hex}`
  return `theme:${selection.qualifiedId}`
}

function extractCssVar(css: string, name: string): string | undefined {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const match = new RegExp(`${escaped}\\s*:\\s*([^;}{]+);`).exec(css)
  return match?.[1]?.trim()
}

function scopeExternalThemeCss(css: string, scopeId: string): string {
  const selector = `[data-theme-stage-id="${scopeId}"]`
  return css
    .replace(/:root\b/g, selector)
    .replace(/html\.dark\b|\.dark\b/g, `${selector}[data-dark="true"]`)
}

function resolveAppliedSelection(
  activeThemeId: string | undefined,
  customAccentHex: string,
  themes: readonly PluginThemeContribution[],
): ThemePickerSelection {
  if (!activeThemeId) return { kind: "default" }
  const customQualifiedId = formatMiuixThemeId(MIUIX_CUSTOM_THEME_ID)
  if (activeThemeId === customQualifiedId || activeThemeId === MIUIX_CUSTOM_THEME_ID) {
    return { kind: "custom", hex: normalizeHexColor(customAccentHex) ?? "#3482ff" }
  }
  const matched = themes.find(
    (entry) => `${entry.pluginId}:${entry.id}` === activeThemeId || entry.id === activeThemeId,
  )
  if (matched && matched.css.trim().length > 0) {
    return { kind: "theme", qualifiedId: `${matched.pluginId}:${matched.id}` }
  }
  const preset = MIUIX_ACCENT_PRESETS.find(
    (entry) => formatMiuixThemeId(entry.id) === activeThemeId || entry.id === activeThemeId,
  )
  if (preset) {
    return { kind: "theme", qualifiedId: formatMiuixThemeId(preset.id) }
  }
  return { kind: "default" }
}

function buildMiuixPreviewVars(hex: string | undefined, isDark: boolean): PreviewVars {
  const base = isDark ? MIUIX_DARK_COLORS : MIUIX_LIGHT_COLORS
  const seed = hex ? parseHexToDynamicColorSeed(hex) : null
  const accent = seed ? deriveMiuixAccentTokens(seed, isDark ? "dark" : "light") : null
  return {
    bg: base.surface,
    fg: base.onSurface,
    card: base.surfaceContainer,
    cardFg: base.onSurfaceContainer,
    primary: accent ? accent.primary : base.primary,
    primaryFg: accent ? accent.onPrimary : base.onPrimary,
    secondary: base.surfaceContainerHigh,
    secondaryFg: base.onSurface,
    mutedFg: isDark ? "#98989d" : "#6b6e75",
    border: base.dividerLine,
    radius: "16px",
  }
}

export function MiuixThemePickerView({
  themes,
  activeThemeId,
  customAccentHex,
  isDark,
  t,
  onConfirmTheme,
}: MiuixThemePickerViewProps) {
  const normalizedSavedCustom = normalizeHexColor(customAccentHex) ?? "#3482ff"
  const applied = useMemo(
    () => resolveAppliedSelection(activeThemeId, normalizedSavedCustom, themes),
    [activeThemeId, normalizedSavedCustom, themes],
  )
  const appliedKey = selectionKey(applied)

  const [preview, setPreview] = useState<ThemePickerSelection>(applied)
  const [customDraft, setCustomDraft] = useState<string>(normalizedSavedCustom)

  useEffect(() => {
    setPreview(applied)
    if (applied.kind === "custom") {
      setCustomDraft(applied.hex)
    }
  }, [appliedKey])

  useEffect(() => {
    setCustomDraft(normalizedSavedCustom)
  }, [normalizedSavedCustom])

  const externalThemes = useMemo(
    () => themes.filter((entry) => entry.pluginId !== MIUIX_PLUGIN_ID && entry.css.trim().length > 0),
    [themes],
  )

  const previewKey = selectionKey(preview)
  const hasPendingChange = previewKey !== appliedKey

  const previewInfo = useMemo(() => {
    if (preview.kind === "default") {
      return {
        name: t("themePicker.defaultName"),
        vars: isDark
          ? {
              bg: "#0a0a0a",
              fg: "#fafafa",
              card: "#171717",
              cardFg: "#fafafa",
              primary: "#e5e5e5",
              primaryFg: "#171717",
              secondary: "#262626",
              secondaryFg: "#fafafa",
              mutedFg: "#a3a3a3",
              border: "#262626",
              radius: "10px",
            }
          : {
              bg: "#ffffff",
              fg: "#171717",
              card: "#ffffff",
              cardFg: "#171717",
              primary: "#171717",
              primaryFg: "#fafafa",
              secondary: "#f5f5f5",
              secondaryFg: "#171717",
              mutedFg: "#737373",
              border: "#e5e5e5",
              radius: "10px",
            },
      }
    }

    if (preview.kind === "custom") {
      return {
        name: `${t("themePicker.customName")} · ${preview.hex.toUpperCase()}`,
        vars: buildMiuixPreviewVars(preview.hex, isDark),
      }
    }

    const miuixPreset = MIUIX_ACCENT_PRESETS.find(
      (preset) => formatMiuixThemeId(preset.id) === preview.qualifiedId,
    )
    if (miuixPreset) {
      return {
        name: `MIUIX · ${miuixPreset.name}`,
        vars: buildMiuixPreviewVars(miuixPreset.id === "pengpai-blue" ? undefined : miuixPreset.hex, isDark),
      }
    }

    const external = externalThemes.find(
      (entry) => `${entry.pluginId}:${entry.id}` === preview.qualifiedId,
    )
    if (external) {
      const defaults = buildMiuixPreviewVars(undefined, isDark)
      return {
        name: external.name,
        vars: {
          ...defaults,
          primary: extractCssVar(external.css, "--primary") ?? defaults.primary,
          primaryFg: extractCssVar(external.css, "--primary-foreground") ?? defaults.primaryFg,
          externalCss: scopeExternalThemeCss(external.css, "miuix-theme-stage"),
        },
      }
    }

    return {
      name: t("themePicker.defaultName"),
      vars: buildMiuixPreviewVars(undefined, isDark),
    }
  }, [preview, isDark, externalThemes, t])

  const stageStyle = {
    "--preview-bg": previewInfo.vars.bg,
    "--preview-fg": previewInfo.vars.fg,
    "--preview-card": previewInfo.vars.card,
    "--preview-card-fg": previewInfo.vars.cardFg,
    "--preview-primary": previewInfo.vars.primary,
    "--preview-primary-fg": previewInfo.vars.primaryFg,
    "--preview-secondary": previewInfo.vars.secondary,
    "--preview-secondary-fg": previewInfo.vars.secondaryFg,
    "--preview-muted-fg": previewInfo.vars.mutedFg,
    "--preview-border": previewInfo.vars.border,
    "--preview-radius": previewInfo.vars.radius,
  } as CSSProperties

  const confirmStyle = {
    "--miuix-confirm-bg": previewInfo.vars.primary,
    "--miuix-confirm-fg": previewInfo.vars.primaryFg,
  } as CSSProperties

  const handleConfirm = () => {
    if (!hasPendingChange) return
    if (preview.kind === "default") {
      onConfirmTheme({})
      return
    }
    if (preview.kind === "custom") {
      onConfirmTheme({
        themeId: formatMiuixThemeId(MIUIX_CUSTOM_THEME_ID),
        customHex: preview.hex,
      })
      return
    }
    const preset = MIUIX_ACCENT_PRESETS.find(
      (entry) => formatMiuixThemeId(entry.id) === preview.qualifiedId,
    )
    onConfirmTheme({
      themeId: preview.qualifiedId,
      ...(preset ? { presetHex: preset.hex } : {}),
    })
  }

  return (
    <section className="miuix-page" data-testid="miuix-theme-picker">
      <header className="miuix-page-header">
        <p className="miuix-page-description">{t("themePicker.description")}</p>
      </header>

      <div className="miuix-surface">
        {previewInfo.vars.externalCss ? <style>{previewInfo.vars.externalCss}</style> : null}
        <div className="miuix-theme-stage-head">
          <span className="miuix-theme-stage-name" data-testid="miuix-theme-preview-name">
            {previewInfo.name}
          </span>
          <span className="miuix-chip" data-testid="miuix-theme-preview-status">
            {hasPendingChange ? t("themePicker.badgePreview") : t("themePicker.badgeCurrent")}
          </span>
        </div>

        <div
          className="miuix-theme-stage"
          data-testid="miuix-theme-preview-stage"
          data-theme-stage-id="miuix-theme-stage"
          data-dark={isDark ? "true" : "false"}
          data-preview-key={previewKey}
          style={stageStyle}
        >
          <div className="miuix-theme-stage-top">
            <strong className="miuix-theme-stage-app">{t("themePicker.previewAppName")}</strong>
            <span className="miuix-theme-stage-badge">{t("themePicker.previewBadge")}</span>
          </div>
          <div className="miuix-theme-stage-card">
            <strong className="miuix-theme-stage-card-title">{t("themePicker.previewCardTitle")}</strong>
            <span className="miuix-theme-stage-card-desc">{t("themePicker.previewCardDescription")}</span>
            <span className="miuix-theme-stage-btn" aria-hidden="true">
              {t("themePicker.previewAction")}
            </span>
          </div>
        </div>
      </div>

      <div className="miuix-section-title" style={{ marginTop: 2 }}>{t("themePicker.swatchesLabel")}</div>
      <div className="miuix-surface">
        <div className="miuix-swatches" style={{ paddingTop: 12, paddingBottom: 10, gap: 10 }}>
          <button
            type="button"
            className="miuix-swatch miuix-theme-swatch-default"
            title={t("themePicker.defaultName")}
            aria-label={t("themePicker.defaultName")}
            aria-pressed={preview.kind === "default"}
            data-theme-swatch="default"
            data-selected={preview.kind === "default" ? "true" : "false"}
            data-applied={applied.kind === "default" ? "true" : "false"}
            onClick={() => setPreview({ kind: "default" })}
          >
            {applied.kind === "default" ? <Check size={16} strokeWidth={2.75} /> : null}
          </button>

          {MIUIX_ACCENT_PRESETS.map((preset) => {
            const qualifiedId = formatMiuixThemeId(preset.id)
            const isSelected = preview.kind === "theme" && preview.qualifiedId === qualifiedId
            const isApplied = applied.kind === "theme" && applied.qualifiedId === qualifiedId
            return (
              <button
                key={preset.id}
                type="button"
                className="miuix-swatch"
                title={`MIUIX · ${preset.name}`}
                aria-label={`MIUIX · ${preset.name}`}
                aria-pressed={isSelected}
                data-theme-swatch={qualifiedId}
                data-selected={isSelected ? "true" : "false"}
                data-applied={isApplied ? "true" : "false"}
                style={{ backgroundColor: preset.hex }}
                onClick={() => setPreview({ kind: "theme", qualifiedId })}
              >
                {isApplied ? <Check size={16} strokeWidth={2.75} /> : null}
              </button>
            )
          })}

          {externalThemes.map((entry) => {
            const qualifiedId = `${entry.pluginId}:${entry.id}`
            const color = extractCssVar(entry.css, "--primary") ?? "#64748b"
            const isSelected = preview.kind === "theme" && preview.qualifiedId === qualifiedId
            const isApplied = applied.kind === "theme" && applied.qualifiedId === qualifiedId
            return (
              <button
                key={qualifiedId}
                type="button"
                className="miuix-swatch"
                title={entry.name}
                aria-label={entry.name}
                aria-pressed={isSelected}
                data-theme-swatch={qualifiedId}
                data-selected={isSelected ? "true" : "false"}
                data-applied={isApplied ? "true" : "false"}
                style={{ backgroundColor: color }}
                onClick={() => setPreview({ kind: "theme", qualifiedId })}
              >
                {isApplied ? <Check size={16} strokeWidth={2.75} /> : null}
              </button>
            )
          })}

          <button
            type="button"
            className="miuix-swatch miuix-theme-swatch-custom"
            title={t("themePicker.customSwatch")}
            aria-label={t("themePicker.customSwatch")}
            aria-pressed={preview.kind === "custom"}
            data-theme-swatch="custom"
            data-selected={preview.kind === "custom" ? "true" : "false"}
            data-applied={applied.kind === "custom" ? "true" : "false"}
            onClick={() => setPreview({ kind: "custom", hex: customDraft })}
          >
            {applied.kind === "custom" ? <Check size={16} strokeWidth={2.75} /> : <Pipette size={15} strokeWidth={2.25} />}
          </button>
        </div>

        {preview.kind === "custom" ? (
          <CustomAccentControls
            value={preview.hex}
            onChange={(hex) => {
              setCustomDraft(hex)
              setPreview({ kind: "custom", hex })
            }}
            labels={{
              hex: t("background.customHex"),
              hue: t("background.customHue"),
              chroma: t("background.customChroma"),
            }}
          />
        ) : null}

        <div className="miuix-theme-confirm-bar">
          {hasPendingChange ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-testid="miuix-theme-reset-preview"
              onClick={() => setPreview(applied)}
            >
              {t("themePicker.cancelPreview")}
            </Button>
          ) : null}
          <button
            type="button"
            className="miuix-theme-confirm-btn"
            data-testid="miuix-theme-confirm"
            style={hasPendingChange ? confirmStyle : undefined}
            disabled={!hasPendingChange}
            onClick={handleConfirm}
          >
            {hasPendingChange ? t("themePicker.confirm") : t("themePicker.applied")}
          </button>
        </div>
      </div>
    </section>
  )
}
