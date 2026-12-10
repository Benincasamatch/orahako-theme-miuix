import { MIUIX_DEFAULT_RADIUS_PX, type MiuixTokenScope } from "./tokens"

export type MiuixSliderStyle = "capsule" | "line"

export interface MiuixPrimitivesSkinOptions {
  readonly scope?: MiuixTokenScope
  readonly radiusBasePx?: number
  readonly squircleEnabled?: boolean
  readonly blurEnabled?: boolean
  readonly pressFeedback?: "sink" | "none"
  readonly sliderStyle?: MiuixSliderStyle
}

/** Squircle-capable shape helper: border radius plus progressive corner-shape. */
function corner(radius: string): string {
  return `border-radius: ${radius};`
}

const SCOPE_ROOT: Record<MiuixTokenScope, string> = {
  shell: 'html[data-orahako-shell="miuix"]',
  settings: "[data-miuix-settings-root]",
  theme: ":root",
}

/**
 * Skins the high-frequency `@orahako/ui-primitives` `data-slot` surfaces with
 * MIUIX measurements. Nothing here depends on Tailwind utilities: the shell and
 * theme packages inject this CSS as a plain `<style>` block.
 */
export function buildMiuixPrimitivesSkinCss(options: MiuixPrimitivesSkinOptions = {}): string {
  const scope: MiuixTokenScope = options.scope ?? "shell"
  const scrollbarRoot = SCOPE_ROOT[scope]
  const scrollbarPrefix = scope === "theme" ? "" : `${scrollbarRoot} `
  // Scope the skin without outranking consumer-owned component layouts.
  const p = scope === "theme" ? "" : `:where(${scrollbarRoot}) `
  const radius = options.radiusBasePx ?? MIUIX_DEFAULT_RADIUS_PX
  const r12 = Math.round(radius * 0.75)
  const r18 = Math.round(radius * 1.125)
  const r24 = Math.round(radius * 1.5)
  const r28 = Math.round(radius * 1.75)
  const blurEnabled = options.blurEnabled ?? true
  const pressFeedback = options.pressFeedback !== "none"
  const sliderStyle: MiuixSliderStyle = options.sliderStyle ?? "capsule"

  // Contexts where a slim line track reads far cleaner than a 26px capsule
  // (e.g. Jukebox playback/seek bars, compact sliders, or explicit line variant).
  const lineSliderContexts = [
    '[data-slot="slider"][data-miuix-slider-variant="line"]',
    '[data-slot="slider"][data-variant="line"]',
    '[data-slot="slider"][data-size="sm"]',
    '[data-slot="slider"][data-compact="true"]',
    '.yuzu-player-bar [data-slot="slider"]:not([data-miuix-slider-variant="capsule"])',
    '[data-yuzu-shell-bar] [data-slot="slider"]:not([data-miuix-slider-variant="capsule"])',
    '[data-yuzu-room-picker] [data-slot="slider"]:not([data-miuix-slider-variant="capsule"])',
    '[data-slot="slider"][aria-label*="进度"]:not([data-miuix-slider-variant="capsule"])',
    '[data-slot="slider"][aria-label*="progress" i]:not([data-miuix-slider-variant="capsule"])',
    '[data-slot="slider"][aria-label*="position" i]:not([data-miuix-slider-variant="capsule"])',
    '[data-slot="slider"][aria-label*="seek" i]:not([data-miuix-slider-variant="capsule"])',
  ]
  const lineSliderBases = sliderStyle === "line"
    ? [`${p}[data-slot="slider"]:not([data-miuix-slider-variant="capsule"])`]
    : lineSliderContexts.map((sel) => `${p}${sel}`)
  const lineSlider = (suffix = "") => lineSliderBases.map((base) => `${base}${suffix}`).join(",\n")

  const css = `
${p}[data-slot="card"] {
  ${corner(`${radius}px`)}
  background-color: var(--m-color-surface-container);
  --tw-ring-shadow: 0 0 #0000 !important;
  --tw-inset-ring-shadow: 0 0 #0000 !important;
  box-shadow: none !important;
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 55%, transparent);
}
${p}[data-slot="card"]:focus-visible {
  outline: 2px solid var(--m-color-focus-ring);
  outline-offset: 2px;
}
${p}[data-slot="card"] [data-slot="card-title"] {
  font-size: var(--m-text-title-small-size);
  line-height: var(--m-text-title-small-line-height);
  font-weight: 600;
  letter-spacing: 0;
}
${p}[data-slot="card"] [data-slot="card-description"] {
  font-size: var(--m-text-body-small-size);
  color: var(--m-color-on-surface-variant);
}
${p}[data-slot="grouped-list-icon"] {
  width: 28px;
  height: 28px;
  border-radius: ${Math.round(radius * 0.5)}px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

${p}[data-slot="switch"] {
  --m-switch-thumb-size: 22px;
  --m-switch-travel: 21px;
  width: 49px;
  height: 28px;
  padding: 0;
  border: 0;
  background-color: var(--m-color-control-inactive);
  transition: background-color 180ms var(--m-ease-decelerate), transform 120ms var(--m-ease-accelerate);
}
${p}[data-slot="switch"][data-state="checked"],
${p}[data-slot="switch"][data-checked] {
  background-color: var(--m-color-primary);
}
${p}[data-slot="switch"]:active:not(:disabled):not([data-disabled]) {
  transform: ${pressFeedback ? "scale(1.04)" : "none"};
}
${p}[data-slot="switch"][data-size="sm"] {
  width: 40px;
  height: 24px;
  --m-switch-thumb-size: 18px;
  --m-switch-travel: 16px;
}
${p}[data-slot="switch-thumb"] {
  width: var(--m-switch-thumb-size);
  height: var(--m-switch-thumb-size);
  margin: 3px;
  background-color: #ffffff;
  translate: none !important;
  transform: translateX(0);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
  transition: transform 220ms cubic-bezier(0.2, 0, 0, 1.2);
}
${p}[data-slot="switch"][data-state="checked"] [data-slot="switch-thumb"],
${p}[data-slot="switch"][data-checked] [data-slot="switch-thumb"] {
  transform: translateX(var(--m-switch-travel));
}

${p}[data-slot="slider"] {
  --m-slider-track-thickness: 26px;
  --m-slider-fill: var(--m-color-primary);
  padding: 8px 0;
}
/* The track is borderless so its content box is exactly one track thickness: the
   capsule below and the key point's end disc share that thickness, which keeps the
   union of the two a single seamless capsule. The 1px frame is an inset ring that
   the fill covers. */
${p}[data-slot="slider"] [data-slot="slider-track"] {
  height: var(--m-slider-track-thickness);
  width: 100%;
  border-radius: 9999px;
  background-color: var(--m-color-surface-container-highest);
  border: 0;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--m-color-outline-variant) 65%, transparent);
}
${p}[data-slot="slider"][data-orientation="vertical"] {
  padding: 0 8px;
  height: 100%;
  min-height: 160px;
  width: auto;
  flex-direction: column;
}
${p}[data-slot="slider"] [data-slot="slider-track"][data-orientation="vertical"] {
  width: var(--m-slider-track-thickness);
  height: 100%;
}
/* The capsule is one pill: the range only supplies its start edge, and the width
   comes from the published --slider-ratio-to so that the end lands exactly half a
   track thickness past the key point centre, as MIUIX does. The range's own box is
   left transparent (its end is Radix's raw percent, which drifts past the key point
   above 50% and short of it below), so nothing square ever shows. */
${p}[data-slot="slider"] [data-slot="slider-range"] {
  background-color: transparent;
}
${p}[data-slot="slider"] [data-slot="slider-range"]::before {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: 100%;
  width: calc(100% + var(--m-slider-track-thickness) * (1 - var(--slider-ratio-to, 1)));
  border-radius: 9999px;
  background-color: var(--m-slider-fill);
  pointer-events: none;
}
${p}[data-slot="slider"] [data-slot="slider-range"][data-orientation="horizontal"] {
  height: 100%;
}
${p}[data-slot="slider"] [data-slot="slider-range"][data-orientation="vertical"] {
  width: 100%;
}
${p}[data-slot="slider"] [data-slot="slider-range"][data-orientation="vertical"]::before {
  inset: auto 0 0 0;
  width: 100%;
  height: 100%;
  height: calc(100% + var(--m-slider-track-thickness) * (1 - var(--slider-ratio-to, 1)));
}
/* The key point is only the white dot painted on top of the capsule: its box is
   the track thickness, because Radix insets its centre by half that box, and the
   dot keeps a press scale so dragging the capsule still feels animated. */
${p}[data-slot="slider"] [data-slot="slider-thumb"] {
  width: var(--m-slider-track-thickness);
  height: var(--m-slider-track-thickness);
  border: 0;
  border-radius: 9999px;
  background-color: transparent;
  --tw-ring-shadow: 0 0 #0000 !important;
  --tw-inset-ring-shadow: 0 0 #0000 !important;
  box-shadow: none !important;
  scale: none !important;
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
${p}[data-slot="slider"] [data-slot="slider-thumb"]::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  background-color: var(--m-color-slider-key-point-foreground);
  transform: translate(-50%, -50%);
}
${p}[data-slot="slider"] [data-slot="slider-thumb"]:focus-visible {
  outline: 2px solid var(--m-color-primary);
  outline-offset: 4px;
}
${p}[data-slot="slider"]:not([data-disabled]) [data-slot="slider-thumb"]:active {
  transform: ${pressFeedback ? "scale(1.4)" : "none"};
  scale: none;
}

/* Slim line slider variant: used globally when sliderStyle="line" and automatically
   for compact media/playback seek bars (such as Jukebox player bars). */
${lineSlider()} {
  --m-slider-line-thickness: 4px;
  --m-slider-thumb-size: 12px;
  padding: 6px 0;
}
${lineSlider('[data-orientation="vertical"]')} {
  padding: 0 6px;
}
${lineSlider(' [data-slot="slider-track"]')} {
  height: var(--m-slider-line-thickness);
  border-radius: 9999px;
  background-color: var(--m-color-surface-container-highest);
  border: 0;
  box-shadow: none;
  transition: height 140ms var(--m-ease-decelerate), width 140ms var(--m-ease-decelerate),
    background-color 140ms var(--m-ease-decelerate);
}
${lineSlider(' [data-slot="slider-track"][data-orientation="vertical"]')} {
  width: var(--m-slider-line-thickness);
  height: 100%;
}
${lineSlider(' [data-slot="slider-range"]')} {
  background-color: var(--m-slider-fill);
  border-radius: 9999px;
}
${lineSlider(' [data-slot="slider-range"]::before')} {
  display: none;
  content: none;
}
${lineSlider(' [data-slot="slider-thumb"]')} {
  width: var(--m-slider-thumb-size);
  height: var(--m-slider-thumb-size);
  background-color: transparent;
}
${lineSlider(' [data-slot="slider-thumb"]::before')} {
  width: var(--m-slider-thumb-size);
  height: var(--m-slider-thumb-size);
  background-color: #ffffff;
  box-shadow: inset 0 0 0 2px var(--m-slider-fill), 0 1px 4px rgba(15, 23, 42, 0.22);
  transition: transform 160ms var(--m-ease-spring, cubic-bezier(0.34, 1.28, 0.64, 1)),
    box-shadow 160ms var(--m-ease-decelerate);
}
${lineSlider(':not([data-disabled]):hover [data-slot="slider-thumb"]::before')} {
  transform: translate(-50%, -50%) scale(1.16);
}
${lineSlider(':not([data-disabled]) [data-slot="slider-thumb"]:active')} {
  transform: ${pressFeedback ? "scale(1.24)" : "none"};
  scale: none;
}
${lineSlider('[data-disabled] [data-slot="slider-range"]')} {
  background-color: color-mix(in srgb, var(--m-color-primary) 55%, var(--m-color-surface-container-highest));
}
${lineSlider('[data-disabled] [data-slot="slider-thumb"]')} {
  display: none;
}
${p}[data-slot="button"] {
  ${corner(`${radius}px`)}
  translate: none;
  min-height: 40px;
  padding: 0 18px;
  border: 0;
  font-weight: 500;
  letter-spacing: 0;
  transition: transform 120ms var(--m-ease-accelerate), background-color 180ms var(--m-ease-decelerate),
    opacity 180ms var(--m-ease-decelerate);
}
${p}[data-slot="button"]:active:not(:disabled) {
  transform: ${pressFeedback ? "scale(0.96)" : "none"};
}
${p}[data-slot="button"]:disabled {
  opacity: 0.4;
}
${p}[data-slot="button"][data-variant="default"] {
  background-color: var(--m-color-primary);
  background-image: var(--m-primary-gradient);
  color: var(--m-color-on-primary);
  box-shadow: 0 8px 20px -10px color-mix(in srgb, var(--m-color-primary) 72%, transparent);
}
${p}[data-slot="button"][data-variant="default"]:hover:not(:disabled) {
  filter: brightness(1.04);
}
${p}[data-slot="button"][data-variant="secondary"],
${p}[data-slot="button"][data-variant="outline"] {
  background-color: var(--m-color-surface-container-high);
  color: var(--m-color-on-surface);
  border: 0;
}
${p}[data-slot="button"][data-variant="ghost"]:hover {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 6%, transparent);
}
${p}[data-slot="button"][data-variant="destructive"] {
  background-color: var(--m-color-error-container);
  color: var(--m-color-on-error-container);
}
${p}[data-slot="button"][data-size="sm"] {
  min-height: 34px;
  padding: 0 14px;
  border-radius: ${Math.round(radius * 0.65)}px;
}
${p}[data-slot="button"][data-size="xs"] {
  min-height: 28px;
  padding: 0 12px;
  border-radius: ${Math.round(radius * 0.55)}px;
}
${p}[data-slot="button"][data-size="lg"] {
  min-height: 48px;
  padding: 0 24px;
  border-radius: ${r18}px;
}
${p}[data-slot="button"][data-size="icon"],
${p}[data-slot="button"][data-size="icon-xs"],
${p}[data-slot="button"][data-size="icon-sm"],
${p}[data-slot="button"][data-size="icon-lg"] {
  min-height: 0;
  padding: 0;
}

${p}[data-slot="input"][data-slot="input"],
${p}[data-slot="textarea"][data-slot="textarea"],
${p}[data-slot="select-trigger"][data-slot="select-trigger"] {
  ${corner(`${r12}px`)}
  min-height: 40px;
  background-color: var(--m-color-surface-container-highest);
  border: 1px solid transparent;
  color: var(--m-color-on-surface);
  transition: border-color 160ms var(--m-ease-decelerate), background-color 160ms var(--m-ease-decelerate);
}
${p}[data-slot="textarea"] {
  min-height: 84px;
  padding: 10px 14px;
}
${p}[data-slot="input"]:focus-visible,
${p}[data-slot="textarea"]:focus-visible,
${p}[data-slot="select-trigger"]:focus-visible,
${p}[data-slot="input"]:focus,
${p}[data-slot="textarea"]:focus {
  outline: none;
  background-color: var(--m-color-surface-container);
  border-color: color-mix(in srgb, var(--m-color-primary) 65%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--m-color-primary) 20%, transparent);
}

${p}:where([data-slot="tabs-list"][data-variant="default"]) {
  height: 36px;
  padding: 3px;
  border-radius: 9999px;
  background-color: var(--m-color-surface-container-highest);
  border: 0;
}
${p}:where([data-slot="tabs-list"][data-variant="default"]) [data-slot="tabs-trigger"] {
  border-radius: 9999px;
  padding: 0 14px;
  color: var(--m-color-on-surface-variant);
  font-weight: 500;
  transition: background-color 220ms var(--m-ease-decelerate), color 220ms var(--m-ease-decelerate);
}
${p}[data-slot="tabs-list"][data-variant="default"] [data-slot="tabs-trigger"][data-state="active"],
${p}[data-slot="tabs-list"][data-variant="default"] [data-slot="tabs-trigger"][data-active],
${p}[data-slot="tabs-list"][data-variant="default"] [data-slot="tabs-trigger"][aria-selected="true"] {
  background-color: var(--m-color-surface-container);
  color: var(--m-color-primary);
  font-weight: 600;
  box-shadow: 0 2px 8px -3px rgba(15, 23, 42, 0.14);
  animation: miuix-pill-in var(--m-duration-base, 220ms) var(--m-ease-spring, cubic-bezier(0.34, 1.28, 0.64, 1)) both;
}
${p}[data-slot="tabs-content"][data-state="active"] {
  animation: miuix-panel-in var(--m-duration-base, 220ms) var(--m-ease-enter, cubic-bezier(0.22, 0.61, 0.36, 1)) both;
}
${p}[data-slot="tabs"][data-orientation="vertical"] [data-slot="tabs-list"][data-variant="default"] {
  height: auto;
  border-radius: ${radius}px;
}

${p}[data-slot="dialog-overlay"],
${p}[data-slot="drawer-overlay"],
${p}[data-slot="sheet-overlay"] {
  background-color: var(--m-color-window-dimming);
  backdrop-filter: ${blurEnabled ? "blur(8px)" : "none"};
  -webkit-backdrop-filter: ${blurEnabled ? "blur(8px)" : "none"};
}
${p}[data-slot="dialog-content"] {
  ${corner(`${r24}px`)}
  padding: 24px;
  background-color: ${blurEnabled ? "color-mix(in srgb, var(--m-color-surface-container) 94%, transparent)" : "var(--m-color-surface-container)"};
  backdrop-filter: ${blurEnabled ? "blur(14px) saturate(1.4)" : "none"};
  -webkit-backdrop-filter: ${blurEnabled ? "blur(14px) saturate(1.4)" : "none"};
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 65%, transparent);
  box-shadow: var(--m-shadow-window);
}
${p}[data-slot="dialog-content"][data-state="open"] {
  animation: miuix-dialog-in var(--m-duration-base, 220ms) var(--m-ease-spring, cubic-bezier(0.34, 1.28, 0.64, 1)) both;
}
${p}[data-slot="drawer-content"],
${p}[data-slot="sheet-content"] {
  ${corner(`${r28}px`)}
  background-color: ${blurEnabled ? "color-mix(in srgb, var(--m-color-surface-container) 95%, transparent)" : "var(--m-color-surface-container)"};
  backdrop-filter: ${blurEnabled ? "blur(14px) saturate(1.4)" : "none"};
  -webkit-backdrop-filter: ${blurEnabled ? "blur(14px) saturate(1.4)" : "none"};
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 65%, transparent);
  box-shadow: var(--m-shadow-window);
  padding-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
}
${p}[data-slot="sheet-content"][data-side="bottom"],
${p}[data-slot="drawer-content"][data-vaul-drawer-direction="bottom"] {
  border-radius: ${r28}px ${r28}px 0 0;
}
${p}[data-slot="sheet-content"][data-side="top"],
${p}[data-slot="drawer-content"][data-vaul-drawer-direction="top"] {
  border-radius: 0 0 ${r28}px ${r28}px;
}
${p}[data-slot="sheet-content"][data-side="left"],
${p}[data-slot="drawer-content"][data-vaul-drawer-direction="left"] {
  border-radius: 0 ${r28}px ${r28}px 0;
}
${p}[data-slot="sheet-content"][data-side="right"],
${p}[data-slot="drawer-content"][data-vaul-drawer-direction="right"] {
  border-radius: ${r28}px 0 0 ${r28}px;
}
${p}[data-slot="dialog-title"],
${p}[data-slot="drawer-title"],
${p}[data-slot="sheet-title"] {
  font-size: var(--m-text-title-small-size);
  line-height: var(--m-text-title-small-line-height);
  font-weight: 600;
}
${p}[data-slot="dialog-description"],
${p}[data-slot="drawer-description"],
${p}[data-slot="sheet-description"] {
  font-size: var(--m-text-body-small-size);
  color: var(--m-color-on-surface-variant);
}

${p}[data-slot="popover-content"],
${p}[data-slot="dropdown-menu-content"],
${p}[data-slot="dropdown-menu-sub-content"],
${p}[data-slot="select-content"] {
  ${corner(`${r18}px`)}
  padding: 6px;
  background-color: ${blurEnabled ? "color-mix(in srgb, var(--m-color-surface-container) 92%, transparent)" : "var(--m-color-surface-container)"};
  backdrop-filter: ${blurEnabled ? "blur(14px) saturate(1.45)" : "none"};
  -webkit-backdrop-filter: ${blurEnabled ? "blur(14px) saturate(1.45)" : "none"};
  box-shadow: var(--m-shadow-window);
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 70%, transparent);
}
${p}[data-slot="popover-content"][data-state="open"],
${p}[data-slot="dropdown-menu-content"][data-state="open"],
${p}[data-slot="dropdown-menu-sub-content"][data-state="open"],
${p}[data-slot="select-content"][data-state="open"] {
  animation: miuix-pop-in var(--m-duration-fast, 140ms) var(--m-ease-enter, cubic-bezier(0.22, 0.61, 0.36, 1)) both;
}
${p}[data-slot="dropdown-menu-item"],
${p}[data-slot="dropdown-menu-checkbox-item"],
${p}[data-slot="dropdown-menu-radio-item"],
${p}[data-slot="dropdown-menu-sub-trigger"],
${p}[data-slot="select-item"] {
  border-radius: ${r12}px;
  padding: 8px 10px;
  font-size: var(--m-text-body-medium-size);
}
${p}[data-slot="dropdown-menu-item"]:focus,
${p}[data-slot="dropdown-menu-item"][data-highlighted],
${p}[data-slot="dropdown-menu-checkbox-item"][data-highlighted],
${p}[data-slot="dropdown-menu-radio-item"][data-highlighted],
${p}[data-slot="dropdown-menu-sub-trigger"][data-highlighted],
${p}[data-slot="select-item"]:focus,
${p}[data-slot="select-item"][data-highlighted] {
  background-color: var(--m-color-surface-container-high);
}

${p}[data-slot="alert"] {
  ${corner(`${radius}px`)}
  padding: 14px 16px;
  border: 0;
}
${p}[data-slot="alert-title"] {
  font-size: var(--m-text-label-large-size);
  font-weight: 600;
}
${p}[data-slot="badge"] {
  border-radius: 9999px;
  padding: 2px 8px;
  font-size: var(--m-text-label-small-size);
  line-height: var(--m-text-label-small-line-height);
  font-weight: 600;
}
${p}[data-slot="progress"] {
  height: 4px;
  background-color: var(--m-color-surface-container-highest);
  border-radius: 9999px;
  overflow: hidden;
}
${p}[data-slot="progress"][data-variant="capsule"] {
  height: 12px;
  background-color: var(--m-color-surface-container-highest);
}
${p}[data-slot="progress-indicator"] {
  background-color: var(--m-color-primary);
  border-radius: 9999px;
  transition: transform 220ms var(--m-ease-decelerate);
}
${p}[data-slot="skeleton"] {
  background-color: var(--m-color-surface-container-high);
  border-radius: ${r12}px;
  animation: miuix-skeleton-pulse 1.6s ease-in-out infinite;
}
${p}[data-sonner-toast][data-styled="true"] {
  border-radius: ${r18}px;
  background-color: var(--m-color-surface-container-high);
  color: var(--m-color-on-surface);
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 70%, transparent);
  box-shadow: var(--m-shadow-window);
}
${p}[data-sonner-toast][data-styled="true"][data-type="error"] {
  background-color: var(--m-color-error-container);
  color: var(--m-color-on-error-container);
}
${p}[data-slot="checkbox"] {
  border-radius: ${Math.round(radius * 0.35)}px;
  background-color: var(--m-color-surface-container-high);
  border-color: var(--m-color-outline);
}
${p}[data-slot="checkbox"][data-state="checked"],
${p}[data-slot="checkbox"][data-checked],
${p}[data-slot="checkbox"][data-state="indeterminate"],
${p}[data-slot="checkbox"][data-indeterminate] {
  background-color: var(--m-color-primary);
  border-color: var(--m-color-primary);
  color: var(--m-color-on-primary);
}
${p}[data-slot="separator"] {
  background-color: var(--m-color-divider-line);
}
${p}tr {
  border-color: color-mix(in srgb, var(--m-color-divider-line) 65%, transparent);
  transition: background-color 140ms var(--m-ease-decelerate);
}
${p}tbody tr:hover {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 3.5%, transparent);
}
${p}[data-slot="scroll-area-scrollbar"] {
  padding: 2px;
}
${p}[data-slot="scroll-area-scrollbar"][data-orientation="vertical"] {
  width: 8px;
}
${p}[data-slot="scroll-area-scrollbar"][data-orientation="horizontal"] {
  height: 8px;
}
${p}[data-slot="scroll-area-thumb"] {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 24%, transparent);
  border-radius: 9999px;
  transition: background-color 150ms var(--m-ease-decelerate);
}
${p}[data-slot="scroll-area-thumb"]:hover {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 40%, transparent);
}
${scrollbarRoot}, ${scrollbarRoot} * {
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--m-color-on-surface) 22%, transparent) transparent;
}
${scrollbarPrefix}::-webkit-scrollbar {
  width: 9px;
  height: 9px;
}
${scrollbarPrefix}::-webkit-scrollbar-track {
  background: transparent;
}
${scrollbarPrefix}::-webkit-scrollbar-thumb {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 20%, transparent);
  border-radius: 9999px;
  border: 2px solid transparent;
  background-clip: content-box;
}
${scrollbarPrefix}::-webkit-scrollbar-thumb:hover {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 34%, transparent);
}

@keyframes miuix-skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}
@keyframes miuix-dialog-in {
  from { opacity: 0; transform: scale(0.97); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes miuix-pop-in {
  from { opacity: 0; transform: scale(0.96) translate3d(0, -2px, 0); }
  to { opacity: 1; transform: none; }
}
@keyframes miuix-panel-in {
  from { opacity: 0; transform: translate3d(0, 6px, 0); }
  to { opacity: 1; transform: none; }
}
@keyframes miuix-pill-in {
  from { transform: scale(0.94); }
  to { transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  ${p}[data-slot="skeleton"],
  ${p}[data-slot="dialog-content"][data-state="open"],
  ${p}[data-slot="popover-content"][data-state="open"],
  ${p}[data-slot="dropdown-menu-content"][data-state="open"],
  ${p}[data-slot="dropdown-menu-sub-content"][data-state="open"],
  ${p}[data-slot="select-content"][data-state="open"],
  ${p}[data-slot="tabs-content"][data-state="active"],
  ${p}[data-slot="tabs-list"][data-variant="default"] [data-slot="tabs-trigger"][data-state="active"] { animation: none !important; }
  ${p}[data-slot="button"], ${p}[data-slot="switch"],
  ${p}[data-slot="switch-thumb"], ${p}[data-slot="slider-thumb"],
  ${p}[data-slot="tabs-trigger"], ${p}tr { transition: none !important; }
  ${p}[data-slot="button"]:active, ${p}[data-slot="switch"]:active,
  ${p}[data-slot="slider-thumb"]:active { transform: none !important; scale: none !important; translate: none !important; }
}
`

  const squircle = options.squircleEnabled ?? true
  const squircleSelectors = [
    "card",
    "button",
    "input",
    "textarea",
    "select-trigger",
    "dialog-content",
    "drawer-content",
    "sheet-content",
    "popover-content",
    "dropdown-menu-content",
    "dropdown-menu-sub-content",
    "select-content",
    "alert",
    "grouped-list-icon",
  ]
    .map((slot) => `${p}[data-slot="${slot}"]`)
    .join(",\n  ")
  const squircleBlock = squircle || scope !== "theme"
    ? `
@supports (corner-shape: squircle) {
  ${squircleSelectors} {
    corner-shape: ${squircle ? "superellipse(1.6)" : "round"};
  }
}
`
    : ""

  return `${css}${squircleBlock}`
}
