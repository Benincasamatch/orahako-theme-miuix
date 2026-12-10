import { formatDynamicSwatchColor, MIUIX_ACCENT_PRESETS } from "@miuix/core"
import type {
  AppearanceColorMode,
  AppearanceSnapshot,
  DerivedComponentProps,
  ObservableSource,
  PluginHostPreferenceSnapshot,
  PluginUIServiceSnapshot,
} from "@orahako/sdk"
import { Button } from "@orahako/ui-primitives"
import { Check, Sparkles } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import type { CSSProperties, ChangeEvent } from "react"

import { MIUIX_SETTINGS_CSS } from "../chrome-styles"
import { MIUIX_SHELL_ID } from "../components/appearance-controls"
import { CustomAccentControls } from "../components/custom-accent-controls"
import { LayoutSettings } from "../components/layout-settings"
import { MiuixSlider } from "../components/miuix-slider"
import { formatMiuixThemeId } from "../register-themes"
import { buildMiuixScopedStyles, useInMiuixShell } from "../shell-styles"
import { type MiuixShellState, type MiuixShellStoreActions } from "../store"

const EMPTY_PREFERENCE: PluginHostPreferenceSnapshot = {}
const EMPTY_UI: PluginUIServiceSnapshot = { pages: [], navigation: [], themes: [], shells: [] }

function defaultUsePreference<R = PluginHostPreferenceSnapshot>(
  selector?: (value: PluginHostPreferenceSnapshot) => R,
): R {
  return (selector ? selector(EMPTY_PREFERENCE) : EMPTY_PREFERENCE) as R
}

function defaultUseUi<R = PluginUIServiceSnapshot>(
  selector?: (value: PluginUIServiceSnapshot) => R,
): R {
  return (selector ? selector(EMPTY_UI) : EMPTY_UI) as R
}

function AccentPresetSwatches({
  isSelected,
  onSelect,
}: {
  isSelected: (preset: (typeof MIUIX_ACCENT_PRESETS)[number]) => boolean
  onSelect: (preset: (typeof MIUIX_ACCENT_PRESETS)[number]) => void
}) {
  return (
    <div className="miuix-swatches">
      {MIUIX_ACCENT_PRESETS.map((preset) => {
        const selected = isSelected(preset)
        return (
          <button
            key={preset.hex}
            type="button"
            className="miuix-swatch"
            title={preset.name}
            aria-label={preset.name}
            aria-pressed={selected}
            data-selected={selected ? "true" : "false"}
            style={{ backgroundColor: preset.hex }}
            onClick={() => onSelect(preset)}
          >
            {selected ? <Check size={16} strokeWidth={2.75} /> : null}
          </button>
        )
      })}
    </div>
  )
}

interface MiuixSettingsPageInject {
  hooks: {
    store: ObservableSource<MiuixShellState>
    backgroundUrl: ObservableSource<string | null>
    appearance: ObservableSource<AppearanceSnapshot>
    preference: ObservableSource<PluginHostPreferenceSnapshot>
    ui: ObservableSource<PluginUIServiceSnapshot>
  }
  actions: MiuixShellStoreActions
  saveBackground: (file: File) => Promise<boolean>
  removeBackground: () => Promise<void>
  setColorMode?: (mode: AppearanceColorMode) => void
  setActiveTheme?: (themeId?: string) => void
  activateShell?: () => void
}

export type MiuixSettingsPageProps = DerivedComponentProps<
  Record<string, never>,
  typeof import("../dictionary").miuixShellDictionary,
  undefined,
  undefined,
  MiuixSettingsPageInject
>

export function MiuixSettingsPage({
  t,
  useStore,
  actions,
  useBackgroundUrl,
  saveBackground,
  removeBackground,
  useAppearance,
  usePreference = defaultUsePreference,
  useUi = defaultUseUi,
  setColorMode,
  setActiveTheme,
  activateShell,
}: MiuixSettingsPageProps) {
  const url = useBackgroundUrl()
  const appearance = useAppearance()
  const preference = usePreference()
  const ui = useUi()
  const inMiuixShell = useInMiuixShell()
  const state = useStore((value) => value)
  const {
    backgroundStyle,
    backgroundOverlayOpacity: overlayOpacity,
    backgroundBlurAmount: blurAmount,
    blurEnabled,
    backgroundImage,
    cardStyle,
    cardOpacity,
    accentMode,
    presetAccentHex,
    customAccentHex,
    surfaceTintMode,
    backgroundPalette: palette,
    backgroundSeedIndex: seedIndex,
    radiusBasePx,
    sliderStyle,
    squircleEnabled,
    pressFeedback,
  } = state
  const scopedStyles = useMemo(
    () => (inMiuixShell ? null : buildMiuixScopedStyles(state, url, "settings")),
    [
      inMiuixShell,
      accentMode,
      presetAccentHex,
      customAccentHex,
      palette,
      seedIndex,
      backgroundStyle,
      url,
      radiusBasePx,
      sliderStyle,
      cardStyle,
      cardOpacity,
      blurEnabled,
      surfaceTintMode,
      squircleEnabled,
      pressFeedback,
    ],
  )
  const activeThemeId = preference.activeTheme
  const activeThemeEntry = activeThemeId
    ? ui.themes.find(
        (theme) => `${theme.pluginId}:${theme.id}` === activeThemeId || theme.id === activeThemeId,
      )
    : undefined
  const activeMiuixPreset = activeThemeId
    ? MIUIX_ACCENT_PRESETS.find(
        (preset) => formatMiuixThemeId(preset.id) === activeThemeId || preset.id === activeThemeId,
      )
    : undefined

  const fileInput = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)


  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || busy) return
    if (file.type && !file.type.startsWith("image/")) {
      setStatus(t("background.unsupported"))
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setStatus(t("background.tooLarge"))
      return
    }
    setBusy(true)
    try {
      const ok = await saveBackground(file)
      setStatus(ok ? t("background.saved") : t("background.unsupported"))
    } catch {
      setStatus(t("background.unsupported"))
    } finally {
      setBusy(false)
    }
  }

  const handleRemove = async () => {
    if (busy) return
    setBusy(true)
    try {
      await removeBackground()
      setStatus(t("background.removed"))
    } catch {
      setStatus(t("background.removeFailed"))
    } finally {
      setBusy(false)
    }
  }

  const backgroundCss: CSSProperties = url
    ? {
        backgroundImage: `url("${url}")`,
        "--miuix-overlay-opacity": (overlayOpacity / 100).toFixed(2),
      } as CSSProperties
    : {}
  const effectiveMaterialTranslucent = cardStyle !== "solid" && blurEnabled
  const effectiveMaterialOpacity = effectiveMaterialTranslucent ? cardOpacity : 100
  const materialGlassBlur = effectiveMaterialTranslucent && cardStyle === "glass"
  const materialDemoCardStyle: CSSProperties = {
    backgroundColor: effectiveMaterialTranslucent
      ? `color-mix(in srgb, var(--m-color-surface-container) ${effectiveMaterialOpacity}%, transparent)`
      : "var(--m-color-surface-container)",
    backdropFilter: materialGlassBlur ? "blur(18px) saturate(1.35)" : "none",
    WebkitBackdropFilter: materialGlassBlur ? "blur(18px) saturate(1.35)" : "none",
  }
  const cardStyleLabel = cardStyle === "solid"
    ? t("background.cardSolid")
    : cardStyle === "translucent"
      ? t("background.cardTranslucent")
      : t("background.cardGlass")
  const cardDemoSubtitle = !effectiveMaterialTranslucent
    ? t("background.cardDemoSubtitleSolid")
    : cardStyle === "glass"
      ? t("background.cardDemoSubtitleGlass", { opacity: effectiveMaterialOpacity })
      : t("background.cardDemoSubtitleTranslucent", { opacity: effectiveMaterialOpacity })

  const skipCardBackdropBlur = backgroundStyle === "blur-overlay" && Boolean(url)
  const isMiuixShellActive =
    inMiuixShell ||
    preference.activeShell === MIUIX_SHELL_ID ||
    preference.activeShell === "miuix"

  return (
    <section
      className="miuix-page"
      data-miuix-settings-root=""
      data-dark={appearance.isDark ? "true" : "false"}
      data-blur={blurEnabled ? "true" : "false"}
      data-card-style={cardStyle}
      data-card-blur={skipCardBackdropBlur ? "false" : "true"}
      data-slider-style={sliderStyle}
      data-press-feedback={pressFeedback}
    >
      {scopedStyles ? (
        <>
          <style data-miuix-settings-tokens>{scopedStyles.tokensCss}</style>
          <style data-miuix-settings-skin>{scopedStyles.skinCss}</style>
          <style data-miuix-settings-styles>{MIUIX_SETTINGS_CSS}</style>
        </>
      ) : null}
      <header className="miuix-page-header">
        <h1 className="miuix-page-title">{t("appearance.title")}</h1>
      </header>

      {!isMiuixShellActive && activateShell ? (
        <div
          className="miuix-surface miuix-shell-notice"
          role="region"
          aria-label={t("appearance.shellInactiveTitle")}
          data-testid="miuix-shell-inactive-notice"
        >
          <div className="miuix-shell-notice-body">
            <span className="miuix-shell-notice-icon" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <div className="miuix-shell-notice-copy">
              <div className="miuix-field-label">{t("appearance.shellInactiveTitle")}</div>
              <div className="miuix-field-hint">{t("appearance.shellInactiveDescription")}</div>
            </div>
          </div>
          <Button type="button" variant="default" size="sm" onClick={activateShell}>
            {t("controls.activateShell")}
          </Button>
        </div>
      ) : null}

      {setColorMode ? (
        <>
          <div className="miuix-section-title">{t("appearance.colorMode")}</div>
          <div className="miuix-surface">
            <div className="miuix-field-row">
              <div className="miuix-segmented" role="group" aria-label={t("appearance.colorMode")}>
                {(["system", "light", "dark"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    data-selected={appearance.colorMode === mode ? "true" : "false"}
                    aria-pressed={appearance.colorMode === mode}
                    onClick={() => setColorMode(mode)}
                  >
                    {t(`appearance.colorMode${mode === "system" ? "System" : mode === "light" ? "Light" : "Dark"}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : null}

      <div className="miuix-section-title">{t("background.image")}</div>
      <div className="miuix-surface" style={{ overflow: "hidden" }}>
        <div className="miuix-preview" data-empty={url ? "false" : "true"} style={backgroundCss}>
          {url ? <div className="miuix-background-overlay" style={{
            opacity: overlayOpacity / 100,
            backdropFilter: blurEnabled && backgroundStyle === "blur-overlay" ? `blur(${blurAmount}px)` : "none",
            WebkitBackdropFilter: blurEnabled && backgroundStyle === "blur-overlay" ? `blur(${blurAmount}px)` : "none",
          }} /> : null}
          <div className="miuix-preview-content">
            <span className="miuix-chip">{url ? t("background.current") : t("background.empty")}</span>
          </div>
        </div>
        <div className="miuix-actions" style={{ paddingTop: 12 }}>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            disabled={busy}
            className="miuix-file-input"
            aria-label={t("background.upload")}
            onChange={handleFile}
          />
          <Button type="button" variant="default" size="sm" disabled={busy} onClick={() => fileInput.current?.click()}>
            {backgroundImage ? t("background.replace") : t("background.upload")}
          </Button>
          {backgroundImage ? (
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={handleRemove}>
              {t("background.remove")}
            </Button>
          ) : null}
        </div>
        {status ? <div role="status" aria-live="polite" className="miuix-field-hint" style={{ padding: "0 16px 14px" }}>{status}</div> : null}
      </div>

      <div className="miuix-section-title">{t("background.overlay")}</div>
      <div className="miuix-surface">
        <div className="miuix-field-row">
          <div className="miuix-segmented" role="group" aria-label={t("background.overlay")}>
            <button
              type="button"
              data-selected={backgroundStyle === "overlay" ? "true" : "false"}
              aria-pressed={backgroundStyle === "overlay"}
              onClick={() => actions.setBackgroundStyle("overlay")}
            >
              {t("background.overlaySolid")}
            </button>
            <button
              type="button"
              data-selected={backgroundStyle === "blur-overlay" ? "true" : "false"}
              aria-pressed={backgroundStyle === "blur-overlay"}
              onClick={() => actions.setBackgroundStyle("blur-overlay")}
            >
              {t("background.overlayBlur")}
            </button>
          </div>
        </div>
        <div className="miuix-slider-block">
          <div className="miuix-field-label miuix-slider-header">
            <span>{t("background.overlayOpacity")}</span>
            <span className="miuix-slider-value">{overlayOpacity}%</span>
          </div>
          <MiuixSlider
            ariaLabel={t("background.overlayOpacity")}
            variant={sliderStyle}
            min={0}
            max={100}
            value={overlayOpacity}
            onChange={(value) => actions.setBackgroundOverlayOpacity(value)}
          />
        </div>
        <div className="miuix-slider-block">
          <div className="miuix-field-label miuix-slider-header">
            <span>{t("background.blurAmount")}</span>
            <span className="miuix-slider-value">{blurAmount}px</span>
          </div>
          <MiuixSlider
            ariaLabel={t("background.blurAmount")}
            variant={sliderStyle}
            disabled={!blurEnabled || backgroundStyle !== "blur-overlay"}
            min={0}
            max={50}
            value={blurAmount}
            onChange={(value) => actions.setBackgroundBlurAmount(value)}
          />
        </div>
      </div>

      <div className="miuix-section-title">{t("background.cards")}</div>
      <div className="miuix-surface">
        <div
          className="miuix-material-demo"
          data-testid="miuix-material-demo"
          data-card-style={cardStyle}
          data-has-wallpaper={url ? "true" : "false"}
        >
          <div
            className="miuix-material-demo-backdrop"
            style={url ? { backgroundImage: `url("${url}")` } : undefined}
            aria-hidden="true"
          >
            {!url ? (
              <>
                <span className="miuix-material-demo-shape" data-shape="bar" />
                <span className="miuix-material-demo-shape" data-shape="ring" />
                <span className="miuix-material-demo-shape" data-shape="stripe" />
              </>
            ) : null}
          </div>
          <div
            className="miuix-material-demo-card"
            data-testid="miuix-material-demo-card"
            style={materialDemoCardStyle}
          >
            <div className="miuix-material-demo-head">
              <span className="miuix-material-demo-title">{t("background.cardDemoTitle")}</span>
              <span className="miuix-chip">{cardStyleLabel} · {effectiveMaterialOpacity}%</span>
            </div>
            <p className="miuix-material-demo-subtitle">{cardDemoSubtitle}</p>
            {cardStyle !== "solid" && !blurEnabled ? (
              <p className="miuix-field-hint" style={{ marginTop: 6 }}>{t("background.cardBlurDisabledHint")}</p>
            ) : null}
            {cardStyle === "glass" && blurEnabled && url && backgroundStyle === "blur-overlay" ? (
              <p className="miuix-field-hint" style={{ marginTop: 6 }}>{t("background.cardGlassBlurOverlayHint")}</p>
            ) : null}
          </div>
        </div>
        <div className="miuix-field-row">
          <div className="miuix-segmented" role="group" aria-label={t("background.cards")}>
            {(["solid", "translucent", "glass"] as const).map((style) => (
              <button
                key={style}
                type="button"
                data-selected={cardStyle === style ? "true" : "false"}
                aria-pressed={cardStyle === style}
                onClick={() => actions.setCardStyle(style)}
              >
                {style === "solid"
                  ? t("background.cardSolid")
                  : style === "translucent"
                    ? t("background.cardTranslucent")
                    : t("background.cardGlass")}
              </button>
            ))}
          </div>
        </div>
        <div className="miuix-slider-block">
          <div className="miuix-field-label miuix-slider-header">
            <span>{t("background.cardOpacity")}</span>
            <span className="miuix-slider-value">{cardOpacity}%</span>
          </div>
          <MiuixSlider
            ariaLabel={t("background.cardOpacity")}
            variant={sliderStyle}
            disabled={cardStyle === "solid"}
            min={50}
            max={100}
            value={cardOpacity}
            onChange={(value) => actions.setCardOpacity(value)}
          />
        </div>
      </div>

      <div className="miuix-section-title">{t("background.accent")}</div>
      <div className="miuix-surface">
        <div className="miuix-field-row">
          <div className="miuix-segmented" role="group" aria-label={t("background.accent")}>
            {(
              [
                ["host", t("background.accentHost")],
                ["preset", t("background.accentPreset")],
                ["wallpaper", t("background.accentWallpaper")],
                ["custom", t("background.accentCustom")],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                data-selected={accentMode === mode ? "true" : "false"}
                aria-pressed={accentMode === mode}
                onClick={() => actions.setAccentMode(mode)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {accentMode === "host" ? (
          <>
            <div className="miuix-field-row">
              <div className="miuix-field-hint" style={{ marginTop: 0 }}>
                {activeThemeEntry
                  ? t("background.accentHostCurrent", { name: activeThemeEntry.name })
                  : activeThemeId
                    ? t("background.accentHostCurrent", { name: activeThemeId })
                    : t("background.accentHostDefault")}
              </div>
              {setActiveTheme && activeThemeId ? (
                <Button type="button" variant="outline" size="xs" onClick={() => setActiveTheme(undefined)}>
                  {t("background.accentHostReset")}
                </Button>
              ) : null}
            </div>
            {setActiveTheme ? (
              <AccentPresetSwatches
                isSelected={(preset) => activeMiuixPreset?.id === preset.id}
                onSelect={(preset) => {
                  setActiveTheme(formatMiuixThemeId(preset.id))
                  actions.setPresetAccentHex(preset.hex)
                }}
              />
            ) : null}
          </>
        ) : null}

        {accentMode === "preset" ? (
          <AccentPresetSwatches
            isSelected={(preset) => presetAccentHex === preset.hex}
            onSelect={(preset) => {
              actions.setPresetAccentHex(preset.hex)
              setActiveTheme?.(formatMiuixThemeId(preset.id))
            }}
          />
        ) : null}

        {accentMode === "wallpaper" ? (
          palette.length > 0 ? (
            <div className="miuix-swatches">
              {palette.map((seed, index) => {
                const selected = seedIndex === index
                return (
                  <button
                    key={`${seed.h}-${seed.c}`}
                    type="button"
                    className="miuix-swatch"
                    aria-label={`${t("background.accentWallpaper")} ${index + 1}: ${formatDynamicSwatchColor(seed)}`}
                    aria-pressed={selected}
                    data-selected={selected ? "true" : "false"}
                    style={{ backgroundColor: formatDynamicSwatchColor(seed) }}
                    onClick={() => actions.setBackgroundSeedIndex(index)}
                  >
                    {selected ? <Check size={16} strokeWidth={2.75} /> : null}
                  </button>
                )
              })}
              <span className="miuix-field-hint" style={{ alignSelf: "center" }}>
                {t("background.extracted", { count: palette.length })}
              </span>
            </div>
          ) : (
            <div className="miuix-field-hint" style={{ padding: "0 16px 14px" }}>
              {t("background.paletteEmpty")}
            </div>
          )
        ) : null}

        {accentMode === "custom" ? (
          <CustomAccentControls
            value={customAccentHex}
            onChange={(hex) => actions.setCustomAccentHex(hex)}
            labels={{
              hex: t("background.customHex"),
              hue: t("background.customHue"),
              chroma: t("background.customChroma"),
            }}
          />
        ) : null}
      </div>

      <div className="miuix-section-title">{t("background.tintMode")}</div>
      <div className="miuix-surface">
        <div className="miuix-field-row">
          <div className="miuix-segmented" role="group" aria-label={t("background.tintMode")}>
            <button
              type="button"
              data-selected={surfaceTintMode === "pure" ? "true" : "false"}
              aria-pressed={surfaceTintMode === "pure"}
              onClick={() => actions.setSurfaceTintMode("pure")}
            >
              {t("background.tintPure")}
            </button>
            <button
              type="button"
              data-selected={surfaceTintMode === "tinted" ? "true" : "false"}
              aria-pressed={surfaceTintMode === "tinted"}
              onClick={() => actions.setSurfaceTintMode("tinted")}
            >
              {t("background.tintTinted")}
            </button>
          </div>
        </div>
      </div>

      <LayoutSettings t={t} useStore={useStore} actions={actions} />

      <div className="miuix-actions" style={{ padding: "0 4px" }}>
        <Button type="button" variant="outline" size="sm" onClick={() => {
          actions.resetToDefaults()
          setColorMode?.("system")
          setStatus(t("appearance.resetConfirm"))
        }}>
          {t("common.reset")}
        </Button>
      </div>
    </section>
  )
}
