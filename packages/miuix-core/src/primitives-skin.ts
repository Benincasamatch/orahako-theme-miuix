import { MIUIX_DEFAULT_RADIUS_PX, type MiuixTokenScope } from "./tokens"

export interface MiuixPrimitivesSkinOptions {
  readonly scope?: MiuixTokenScope
  readonly radiusBasePx?: number
  readonly squircleEnabled?: boolean
  readonly blurEnabled?: boolean
  readonly pressFeedback?: "sink" | "none"
}

/** Squircle-capable shape helper: border radius plus progressive corner-shape. */
function corner(radius: string): string {
  return `border-radius: ${radius};`
}

/**
 * Skins the high-frequency `@orahako/ui-primitives` `data-slot` surfaces with
 * MIUIX measurements. Nothing here depends on Tailwind utilities: the shell and
 * theme packages inject this CSS as a plain `<style>` block.
 */
export function buildMiuixPrimitivesSkinCss(options: MiuixPrimitivesSkinOptions = {}): string {
  const scope: MiuixTokenScope = options.scope ?? "shell"
  // Scope the skin without outranking consumer-owned component layouts.
  const p = scope === "shell" ? ':where(html[data-orahako-shell="miuix"]) ' : ""
  const radius = options.radiusBasePx ?? MIUIX_DEFAULT_RADIUS_PX
  const r12 = Math.round(radius * 0.75)
  const r18 = Math.round(radius * 1.125)
  const r24 = Math.round(radius * 1.5)
  const r28 = Math.round(radius * 1.75)
  const blurEnabled = options.blurEnabled ?? true
  const pressFeedback = options.pressFeedback !== "none"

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
  padding: 8px 0;
}
${p}[data-slot="slider-track"] {
  height: 26px;
  width: 100%;
  border-radius: 9999px;
  background-color: var(--m-color-surface-container-highest);
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 65%, transparent);
}
${p}[data-slot="slider"][data-orientation="vertical"] {
  padding: 0 8px;
  height: 100%;
  min-height: 160px;
  width: auto;
  flex-direction: column;
}
${p}[data-slot="slider-track"][data-orientation="vertical"] {
  width: 26px;
  height: 100%;
}
${p}[data-slot="slider-range"] {
  background-color: var(--m-color-primary);
  border-radius: 9999px;
}
${p}[data-slot="slider-range"][data-orientation="horizontal"] {
  height: 100%;
}
${p}[data-slot="slider-range"][data-orientation="vertical"] {
  width: 100%;
}
${p}[data-slot="slider-thumb"] {
  width: 14px;
  height: 14px;
  border: 0;
  border-radius: 9999px;
  background-color: var(--m-color-slider-key-point-foreground);
  --tw-ring-shadow: 0 0 #0000 !important;
  --tw-inset-ring-shadow: 0 0 #0000 !important;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.06) !important;
  scale: none !important;
  transition: transform 140ms var(--m-ease-accelerate), box-shadow 140ms var(--m-ease-decelerate);
}
${p}[data-slot="slider"][data-orientation="vertical"] [data-slot="slider-thumb"] {
  width: 14px;
  height: 14px;
}
${p}[data-slot="slider-thumb"]:focus-visible {
  outline: 2px solid var(--m-color-primary);
  outline-offset: 4px;
}
${p}[data-slot="slider"]:not([data-disabled]) [data-slot="slider-thumb"]:active {
  transform: ${pressFeedback ? "scale(1.18)" : "none"};
  scale: none;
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
  color: var(--m-color-on-primary);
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

${p}[data-slot="input"],
${p}[data-slot="textarea"],
${p}[data-slot="select-trigger"] {
  ${corner(`${r12}px`)}
  min-height: 40px;
  background-color: var(--m-color-surface-container-high);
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
  border-color: var(--m-color-primary);
  box-shadow: 0 0 0 2px var(--m-color-focus-ring);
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
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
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
  background-color: var(--m-color-surface-container);
  box-shadow: var(--m-shadow-window);
}
${p}[data-slot="drawer-content"],
${p}[data-slot="sheet-content"] {
  ${corner(`${r28}px`)}
  background-color: var(--m-color-surface-container);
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
  background-color: var(--m-color-surface-container);
  box-shadow: var(--m-shadow-window);
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 70%, transparent);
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
}
${p}[data-slot="progress-indicator"] {
  background-color: var(--m-color-primary);
  border-radius: 9999px;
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
${scope === "shell" ? 'html[data-orahako-shell="miuix"], html[data-orahako-shell="miuix"] *' : ':root, :root *'} {
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--m-color-on-surface) 22%, transparent) transparent;
}
${scope === "shell" ? 'html[data-orahako-shell="miuix"] ::-webkit-scrollbar' : '::-webkit-scrollbar'} {
  width: 5px;
  height: 5px;
}
${scope === "shell" ? 'html[data-orahako-shell="miuix"] ::-webkit-scrollbar-track' : '::-webkit-scrollbar-track'} {
  background: transparent;
}
${scope === "shell" ? 'html[data-orahako-shell="miuix"] ::-webkit-scrollbar-thumb' : '::-webkit-scrollbar-thumb'} {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 22%, transparent);
  border-radius: 9999px;
}
${scope === "shell" ? 'html[data-orahako-shell="miuix"] ::-webkit-scrollbar-thumb:hover' : '::-webkit-scrollbar-thumb:hover'} {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 38%, transparent);
}

@keyframes miuix-skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}
@media (prefers-reduced-motion: reduce) {
  ${p}[data-slot="skeleton"] { animation: none; }
  ${p}[data-slot="button"], ${p}[data-slot="switch"],
  ${p}[data-slot="switch-thumb"], ${p}[data-slot="slider-thumb"],
  ${p}[data-slot="tabs-trigger"] { transition: none !important; }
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
  const squircleBlock = squircle || scope === "shell"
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
