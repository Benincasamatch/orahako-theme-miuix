import { Switch, useIsMobile } from "@orahako/ui-primitives"
import type { MiuixSettingsPageProps } from "../pages/miuix-settings-page"

import { MiuixSlider } from "./miuix-slider"
import { MIUIX_SIDEBAR_MIN_WIDTH, MIUIX_SIDEBAR_MAX_WIDTH } from "../store"
import type {
  MiuixMobileNavStyle,
  MiuixNavLabelMode,
  MiuixPageTransition,
  MiuixSidebarMode,
} from "../store"

type LayoutSettingsProps = Pick<MiuixSettingsPageProps, "t" | "useStore" | "actions">

interface SegmentOption<T extends string> {
  value: T
  label: string
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly SegmentOption<T>[]
  onChange: (value: T) => void
}) {
  return (
    <div className="miuix-segmented" role="radiogroup" aria-label={label}>
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          tabIndex={option.value === value ? 0 : -1}
          onKeyDown={(event) => {
            let next: number
            if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % options.length
            else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + options.length - 1) % options.length
            else if (event.key === "Home") next = 0
            else if (event.key === "End") next = options.length - 1
            else return
            event.preventDefault()
            const selection = options[next]
            if (!selection) return
            onChange(selection.value)
            event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus()
          }}
          data-selected={option.value === value ? "true" : "false"}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function LayoutSettings({ t, useStore, actions }: LayoutSettingsProps) {
  const mobileNavStyle = useStore((state) => state.mobileNavStyle)
  const mobileNavLabelMode = useStore((state) => state.mobileNavLabelMode)
  const largeTitleEnabled = useStore((state) => state.largeTitleEnabled)
  const desktopSidebarMode = useStore((state) => state.desktopSidebarMode)
  const sidebarWidth = useStore((state) => state.sidebarWidth)
  const squircleEnabled = useStore((state) => state.squircleEnabled)
  const blurEnabled = useStore((state) => state.blurEnabled)
  const pressFeedback = useStore((state) => state.pressFeedback)
  const pageTransition = useStore((state) => state.pageTransition)
  const isMobile = useIsMobile()

  return (
    <>
      <div className="miuix-section-title">{t("appearance.navigation")}</div>
      <div className="miuix-surface">
        {isMobile ? (
          <>
        <div className="miuix-field-row">
          <div>
            <div className="miuix-field-label">{t("appearance.mobileNavStyle")}</div>
          </div>
          <Segmented<MiuixMobileNavStyle>
            label={t("appearance.mobileNavStyle")}
            value={mobileNavStyle}
            onChange={(value) => actions.setMobileNavStyle(value)}
            options={[
              { value: "floating", label: t("appearance.mobileNavFloating") },
              { value: "classic", label: t("appearance.mobileNavClassic") },
            ]}
          />
        </div>
        <div className="miuix-field-row">
          <div className="miuix-field-label">{t("appearance.mobileNavLabels")}</div>
          <Segmented<MiuixNavLabelMode>
            label={t("appearance.mobileNavLabels")}
            value={mobileNavLabelMode}
            onChange={(value) => actions.setMobileNavLabelMode(value)}
            options={[
              { value: "always", label: t("appearance.labelsAlways") },
              { value: "selected", label: t("appearance.labelsSelected") },
              { value: "icon-only", label: t("appearance.labelsIconOnly") },
            ]}
          />
        </div>
        <div className="miuix-field-row">
          <div>
            <div className="miuix-field-label">{t("appearance.largeTitle")}</div>
            <div className="miuix-field-hint">{t("appearance.largeTitleDescription")}</div>
          </div>
          <Switch aria-label={t("appearance.largeTitle")} checked={largeTitleEnabled} onCheckedChange={(checked) => actions.setLargeTitleEnabled(checked)} />
        </div>
          </>
        ) : (
          <>
        <div className="miuix-field-row">
          <div className="miuix-field-label">{t("appearance.sidebarMode")}</div>
          <Segmented<MiuixSidebarMode>
            label={t("appearance.sidebarMode")}
            value={desktopSidebarMode}
            onChange={(value) => actions.setDesktopSidebarMode(value)}
            options={[
              { value: "expanded", label: t("appearance.sidebarExpanded") },
              { value: "rail", label: t("appearance.sidebarRail") },
            ]}
          />
        </div>
        <div className="miuix-slider-block">
          <div className="miuix-field-label miuix-slider-header">
            <span>{t("appearance.sidebarWidth")}</span>
            <span className="miuix-slider-value">{sidebarWidth}px</span>
          </div>
          <MiuixSlider
            ariaLabel={t("appearance.sidebarWidth")}
            min={MIUIX_SIDEBAR_MIN_WIDTH}
            max={MIUIX_SIDEBAR_MAX_WIDTH}
            value={sidebarWidth}
            disabled={desktopSidebarMode === "rail"}
            onChange={(value) => actions.setSidebarWidth(value)}
          />
        </div>
          </>
        )}
      </div>

      <div className="miuix-section-title">{t("appearance.texture")}</div>
      <div className="miuix-surface">
        <div className="miuix-field-row">
          <div className="miuix-field-label">{t("appearance.squircle")}</div>
          <Switch aria-label={t("appearance.squircle")} checked={squircleEnabled} onCheckedChange={(checked) => actions.setSquircleEnabled(checked)} />
        </div>
        <div className="miuix-field-row">
          <div className="miuix-field-label">{t("appearance.blur")}</div>
          <Switch aria-label={t("appearance.blur")} checked={blurEnabled} onCheckedChange={(checked) => actions.setBlurEnabled(checked)} />
        </div>
        <div className="miuix-field-row">
          <div className="miuix-field-label">{t("appearance.pressFeedback")}</div>
          <Switch
            aria-label={t("appearance.pressFeedback")}
            checked={pressFeedback === "sink"}
            onCheckedChange={(checked) => actions.setPressFeedback(checked ? "sink" : "none")}
          />
        </div>
      </div>

      <div className="miuix-section-title">{t("appearance.motion")}</div>
      <div className="miuix-surface">
        <div className="miuix-field-row">
          <div className="miuix-field-label">{t("appearance.pageTransition")}</div>
          <Segmented<MiuixPageTransition>
            label={t("appearance.pageTransition")}
            value={pageTransition}
            onChange={(value) => actions.setPageTransition(value)}
            options={[
              { value: "folme", label: t("appearance.transitionFolme") },
              { value: "fade", label: t("appearance.transitionFade") },
              { value: "none", label: t("appearance.transitionNone") },
            ]}
          />
        </div>
      </div>

    </>
  )
}
