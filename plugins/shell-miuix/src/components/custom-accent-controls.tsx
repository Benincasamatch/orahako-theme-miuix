import { normalizeHexColor, oklchToHex, srgbToOklch } from "@miuix/core"
import { useEffect, useRef, useState } from "react"

import { MiuixSlider } from "./miuix-slider"

const MAX_CHROMA = 0.24
const FALLBACK_MID_LIGHTNESS = 0.58

interface OklchDraft {
  readonly l: number
  readonly c: number
  readonly h: number
}

function parseHexToOklchDraft(hex: string): OklchDraft {
  const normalized = normalizeHexColor(hex) ?? "#3482ff"
  const r = Number.parseInt(normalized.slice(1, 3), 16)
  const g = Number.parseInt(normalized.slice(3, 5), 16)
  const b = Number.parseInt(normalized.slice(5, 7), 16)
  const { l, c, h } = srgbToOklch(r, g, b)
  return {
    l,
    c: Math.min(MAX_CHROMA, Math.max(0, c)),
    h: Math.round(h) % 360,
  }
}

export interface CustomAccentControlsProps {
  readonly value: string
  readonly onChange: (hex: string) => void
  readonly labels: {
    readonly hex: string
    readonly hue: string
    readonly chroma: string
  }
}

/**
 * Keeps canonical OKLCH slider coordinates decoupled from lossy sRGB hex
 * round-trips so dragging Hue never shifts Saturation or vice versa.
 */
export function CustomAccentControls({ value, onChange, labels }: CustomAccentControlsProps) {
  const normalizedValue = normalizeHexColor(value) ?? "#3482ff"
  const [hexDraft, setHexDraft] = useState(normalizedValue)
  const [oklch, setOklch] = useState<OklchDraft>(() => parseHexToOklchDraft(normalizedValue))
  const lastEmittedHex = useRef<string | null>(null)

  useEffect(() => {
    const incoming = normalizeHexColor(value)
    if (!incoming || incoming === lastEmittedHex.current) return
    lastEmittedHex.current = null
    setHexDraft((draft) => (normalizeHexColor(draft) === incoming ? draft : incoming))
    setOklch(parseHexToOklchDraft(incoming))
  }, [value])

  const updateFromSliders = (nextH: number, nextC: number) => {
    const safeH = ((Math.round(nextH) % 360) + 360) % 360
    const safeC = Math.min(MAX_CHROMA, Math.max(0, nextC))
    const nextL =
      safeC > 0 && oklch.c < 0.005 && (oklch.l < 0.2 || oklch.l > 0.9)
        ? FALLBACK_MID_LIGHTNESS
        : oklch.l
    const nextHex = oklchToHex(nextL, safeC, safeH)
    lastEmittedHex.current = nextHex
    setOklch({ l: nextL, c: safeC, h: safeH })
    setHexDraft(nextHex)
    onChange(nextHex)
  }

  const commitHex = (raw: string) => {
    setHexDraft(raw)
    const normalized = normalizeHexColor(raw)
    if (!normalized) return
    lastEmittedHex.current = normalized
    setOklch(parseHexToOklchDraft(normalized))
    onChange(normalized)
  }

  return (
    <>
      <div className="miuix-input-row">
        <input
          className="miuix-text-input"
          value={hexDraft}
          spellCheck={false}
          maxLength={9}
          aria-label={labels.hex}
          aria-invalid={normalizeHexColor(hexDraft) === null}
          autoComplete="off"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              const normalized = normalizeHexColor(hexDraft)
              if (normalized) setHexDraft(normalized)
            } else if (event.key === "Escape") {
              event.preventDefault()
              setHexDraft(normalizedValue)
            }
          }}
          onChange={(event) => commitHex(event.target.value)}
        />
        <span
          className="miuix-swatch"
          style={{ backgroundColor: normalizedValue, flex: "none" }}
          aria-hidden="true"
        />
      </div>
      <div className="miuix-slider-block">
        <div className="miuix-field-label miuix-slider-header">
          <span>{labels.hue}</span>
          <span className="miuix-slider-value">{Math.round(oklch.h)}°</span>
        </div>
        <MiuixSlider
          ariaLabel={labels.hue}
          variant="line"
          min={0}
          max={359}
          value={Math.round(oklch.h)}
          onChange={(hue) => updateFromSliders(hue, oklch.c)}
        />
      </div>
      <div className="miuix-slider-block">
        <div className="miuix-field-label miuix-slider-header">
          <span>{labels.chroma}</span>
          <span className="miuix-slider-value">{Math.round((Math.min(MAX_CHROMA, oklch.c) / MAX_CHROMA) * 100)}%</span>
        </div>
        <MiuixSlider
          ariaLabel={labels.chroma}
          variant="line"
          min={0}
          max={MAX_CHROMA}
          step={0.001}
          value={Math.min(MAX_CHROMA, oklch.c)}
          onChange={(chroma) => updateFromSliders(oklch.h, chroma)}
        />
      </div>
    </>
  )
}
