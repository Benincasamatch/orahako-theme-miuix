import type { MiuixSliderStyle } from "@miuix/core"
import type { CSSProperties, ChangeEvent } from "react"

export interface MiuixSliderProps {
  value: number
  min: number
  max: number
  step?: number
  disabled?: boolean
  variant?: MiuixSliderStyle
  ariaLabel: string
  onChange: (value: number, event: ChangeEvent<HTMLInputElement>) => void
}

/**
 * HyperOS slider backed by a native range input so keyboard navigation,
 * assistive tech, and touch dragging behave natively. Supports both the
 * signature rounded capsule track and a slim line track variant.
 */
export function MiuixSlider({
  value,
  min,
  max,
  step,
  disabled = false,
  variant = "capsule",
  ariaLabel,
  onChange,
}: MiuixSliderProps) {
  const span = max - min
  const ratio = span > 0 ? Math.min(1, Math.max(0, (value - min) / span)) : 0
  const style = { "--miuix-slider-ratio": ratio.toFixed(4) } as CSSProperties

  return (
    <div
      className="miuix-slider"
      data-variant={variant}
      data-disabled={disabled ? "true" : "false"}
      style={style}
    >
      <div className="miuix-slider-track" aria-hidden="true">
        <div className="miuix-slider-fill">
          <span className="miuix-slider-dot" />
        </div>
      </div>
      <input
        className="miuix-slider-input"
        type="range"
        aria-label={ariaLabel}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value), event)}
      />
    </div>
  )
}
