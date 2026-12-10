import type { CSSProperties } from "react"

import type { MiuixBackgroundStyle } from "../store"

export interface BackgroundLayerProps {
  url: string | null
  style: MiuixBackgroundStyle
  overlayOpacity: number
  blurAmount: number
  ambientGlow?: boolean
}

export function BackgroundLayer({
  url,
  style,
  overlayOpacity,
  blurAmount,
  ambientGlow = true,
}: BackgroundLayerProps) {
  const opacity = Math.min(100, Math.max(0, overlayOpacity)) / 100
  const css = {
    "--miuix-overlay-opacity": opacity.toFixed(2),
    "--miuix-background-blur": `${Math.min(50, Math.max(0, blurAmount))}px`,
  } as CSSProperties

  return (
    <div
      className="miuix-background"
      data-image={url ? "true" : "false"}
      data-style={style}
      data-glow={ambientGlow ? "true" : "false"}
      style={css}
      aria-hidden="true"
    >
      {url ? <img className="miuix-background-image" src={url} alt="" draggable={false} /> : null}
      <div className="miuix-background-overlay" />
    </div>
  )
}
