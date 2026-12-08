export interface DynamicColorSeed {
  readonly h: number
  readonly c: number
}

export interface MiuixAccentTokens {
  readonly primary: string
  readonly onPrimary: string
  readonly primaryContainer: string
  readonly onPrimaryContainer: string
  readonly tertiaryContainer: string
  readonly onTertiaryContainer: string
  readonly disabledPrimary: string
  readonly sliderKeyPointForeground: string
}

const HUE_BUCKETS = 24
const MIN_HUE_SEPARATION_DEG = 32
const MAX_SAMPLE_DIMENSION = 64

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function linearize(channel: number): number {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function delinearize(channel: number): number {
  const value = clamp(channel, 0, 1)
  return value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055
}

export function isDynamicColorSeed(value: unknown): value is DynamicColorSeed {
  if (typeof value !== "object" || value === null) return false
  const seed = value as Partial<DynamicColorSeed>
  return (
    typeof seed.h === "number" &&
    Number.isFinite(seed.h) &&
    seed.h >= 0 &&
    seed.h <= 360 &&
    typeof seed.c === "number" &&
    Number.isFinite(seed.c) &&
    seed.c >= 0 &&
    seed.c <= 0.4
  )
}

export function normalizeDynamicColorSeed(seed: DynamicColorSeed): DynamicColorSeed {
  const hue = ((seed.h % 360) + 360) % 360
  return {
    h: Math.round(hue * 10) / 10,
    c: Math.round(clamp(seed.c, 0, 0.24) * 10000) / 10000,
  }
}

export function normalizeDynamicColorPalette(seeds: readonly DynamicColorSeed[]): DynamicColorSeed[] {
  return seeds.filter(isDynamicColorSeed).slice(0, 4).map(normalizeDynamicColorSeed)
}

/** sRGB (0..255 channels) → OKLCH with h in degrees. */
export function srgbToOklch(r: number, g: number, b: number): DynamicColorSeed & { l: number } {
  const lr = linearize(r)
  const lg = linearize(g)
  const lb = linearize(b)

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb

  const l_ = Math.cbrt(l)
  const m_ = Math.cbrt(m)
  const s_ = Math.cbrt(s)

  const lightness = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_
  const axisB = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_

  const chroma = Math.hypot(a, axisB)
  const hue = ((Math.atan2(axisB, a) * 180) / Math.PI + 360) % 360
  return { l: clamp(lightness, 0, 1), c: chroma, h: hue }
}

export function relativeLuminance(hex: string): number {
  const normalized = normalizeHexColor(hex)
  if (!normalized) return 0
  const r = Number.parseInt(normalized.slice(1, 3), 16)
  const g = Number.parseInt(normalized.slice(3, 5), 16)
  const b = Number.parseInt(normalized.slice(5, 7), 16)
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

/** OKLCH → hex, clamping out-of-gamut channels per Ottosson's matrices. */
export function oklchToHex(l: number, c: number, h: number): string {
  const hue = (h * Math.PI) / 180
  const a = c * Math.cos(hue)
  const b = c * Math.sin(hue)

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b
  const s_ = l - 0.0894841775 * a - 1.291485548 * b

  const cube = (value: number) => value * value * value
  const lc = cube(l_)
  const mc = cube(m_)
  const sc = cube(s_)

  const r = 4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc
  const g = -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc
  const blue = -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc

  const channel = (value: number) =>
    Math.round(delinearize(value) * 255)
      .toString(16)
      .padStart(2, "0")
  return `#${channel(r)}${channel(g)}${channel(blue)}`
}

export function normalizeHexColor(value: string): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim().toLowerCase()
  if (/^#[0-9a-f]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`
  }
  if (/^#[0-9a-f]{6}$/.test(trimmed)) return trimmed
  if (/^#[0-9a-f]{8}$/.test(trimmed)) return trimmed.slice(0, 7)
  return null
}

export function parseHexToDynamicColorSeed(hex: string): DynamicColorSeed | null {
  const normalized = normalizeHexColor(hex)
  if (!normalized) return null
  const r = Number.parseInt(normalized.slice(1, 3), 16)
  const g = Number.parseInt(normalized.slice(3, 5), 16)
  const b = Number.parseInt(normalized.slice(5, 7), 16)
  const { c, h } = srgbToOklch(r, g, b)
  return normalizeDynamicColorSeed({ c, h })
}

export function formatDynamicSwatchColor(seed: DynamicColorSeed): string {
  const normalized = normalizeDynamicColorSeed(seed)
  return oklchToHex(0.56, Math.min(normalized.c, 0.18), normalized.h)
}

interface PaletteBucket {
  weight: number
  count: number
  chromaSum: number
  sinSum: number
  cosSum: number
  lightnessSum: number
}

/**
 * Extracts up to `maxColors` accent seeds from RGBA pixels. Near-neutral,
 * near-white and near-black pixels are ignored, then hues are grouped into 24
 * buckets and the surviving buckets are kept at least 32° apart.
 */
export function extractPaletteFromRgba(
  data: Uint8ClampedArray | readonly number[],
  maxColors = 4
): DynamicColorSeed[] {
  const limit = Math.max(0, Math.trunc(maxColors))
  if (limit === 0) return []
  const buckets = new Map<number, PaletteBucket>()
  for (let index = 0; index + 3 < data.length; index += 4) {
    const alpha = data[index + 3] ?? 0
    if (alpha < 128) continue
    const { l, c, h } = srgbToOklch(data[index] ?? 0, data[index + 1] ?? 0, data[index + 2] ?? 0)
    if (l < 0.16 || l > 0.94 || c < 0.035) continue
    const weight =
      (0.35 + (0.65 * Math.min(c, 0.24)) / 0.24) * Math.max(0.25, 1 - Math.abs(l - 0.56) * 1.1) * (alpha / 255)
    const bucketIndex = clamp(Math.floor((h / 360) * HUE_BUCKETS), 0, HUE_BUCKETS - 1)
    const bucket = buckets.get(bucketIndex) ?? {
      weight: 0,
      count: 0,
      chromaSum: 0,
      sinSum: 0,
      cosSum: 0,
      lightnessSum: 0,
    }
    const radians = (h * Math.PI) / 180
    bucket.weight += weight
    bucket.count += 1
    bucket.chromaSum += c * weight
    bucket.lightnessSum += l * weight
    bucket.sinSum += Math.sin(radians) * weight
    bucket.cosSum += Math.cos(radians) * weight
    buckets.set(bucketIndex, bucket)
  }

  const candidates = [...buckets.values()]
    .filter((bucket) => bucket.weight > 0)
    .map((bucket) => {
      const hue = ((Math.atan2(bucket.sinSum, bucket.cosSum) * 180) / Math.PI + 360) % 360
      const chroma = bucket.chromaSum / bucket.weight
      const lightness = bucket.lightnessSum / bucket.weight
      const score = bucket.weight * (0.45 + 0.55 * Math.min(chroma / 0.16, 1))
      return { seed: normalizeDynamicColorSeed({ c: chroma, h: hue }), score, lightness }
    })
    .sort((left, right) => right.score - left.score)

  const selected: DynamicColorSeed[] = []
  for (const candidate of candidates) {
    if (selected.length >= limit) break
    const separated = selected.every((seed) => {
      const delta = Math.abs(seed.h - candidate.seed.h)
      return Math.min(delta, 360 - delta) >= MIN_HUE_SEPARATION_DEG
    })
    if (separated) selected.push(candidate.seed)
  }
  return selected
}

/** Samples a downscaled 64px canvas; resolves `[]` outside a browser. */
export async function extractPaletteFromImageSource(
  src: string,
  maxColors = 4
): Promise<DynamicColorSeed[]> {
  if (typeof document === "undefined" || typeof Image === "undefined") return []
  return new Promise<DynamicColorSeed[]>((resolve) => {
    const image = new Image()
    if (!src.startsWith("data:") && !src.startsWith("blob:")) image.crossOrigin = "anonymous"
    image.onload = () => {
      try {
        const width = Math.max(1, image.naturalWidth || image.width)
        const height = Math.max(1, image.naturalHeight || image.height)
        const scale = Math.min(1, MAX_SAMPLE_DIMENSION / Math.max(width, height))
        const canvas = document.createElement("canvas")
        canvas.width = Math.max(1, Math.round(width * scale))
        canvas.height = Math.max(1, Math.round(height * scale))
        const context = canvas.getContext("2d")
        if (!context) {
          resolve([])
          return
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(extractPaletteFromRgba(context.getImageData(0, 0, canvas.width, canvas.height).data, maxColors))
      } catch {
        resolve([])
      }
    }
    image.onerror = () => resolve([])
    image.src = src
  })
}

/** Keep emphasized controls white-on-accent, including gamut-clipped seeds. */
function primaryForWhiteText(l: number, c: number, h: number): string {
  const maxLuminance = 1.05 / 4.5 - 0.05
  let primary = oklchToHex(l, c, h)
  while (relativeLuminance(primary) > maxLuminance) {
    l -= 0.01
    primary = oklchToHex(l, c, h)
  }
  return primary
}

/**
 * Derives the MIUIX accent roles from a monet seed. Light and dark roles carry
 * independent lightness/chroma curves; surfaces stay pure unless the caller
 * tints them explicitly.
 */
export function deriveMiuixAccentTokens(
  seed: DynamicColorSeed,
  colorMode: "light" | "dark" = "light"
): MiuixAccentTokens {
  const { c, h } = normalizeDynamicColorSeed(seed)
  if (colorMode === "dark") {
    const primary = primaryForWhiteText(0.58, Math.min(c * 0.95, 0.17), h)
    return {
      primary,
      onPrimary: "#ffffff",
      primaryContainer: oklchToHex(0.32, Math.min(c * 0.5, 0.09), h),
      onPrimaryContainer: oklchToHex(0.86, Math.min(c * 0.35, 0.06), h),
      tertiaryContainer: oklchToHex(0.34, Math.min(c * 0.25, 0.06), h),
      onTertiaryContainer: oklchToHex(0.74, Math.min(c * 0.9, 0.15), h),
      disabledPrimary: oklchToHex(0.36, Math.min(c, 0.03), h),
      sliderKeyPointForeground: "#ffffff",
    }
  }

  const primary = primaryForWhiteText(0.56, Math.min(c * 1.08, 0.19), h)
  return {
    primary,
    onPrimary: "#ffffff",
    primaryContainer: oklchToHex(0.93, Math.min(c * 0.28, 0.05), h),
    onPrimaryContainer: oklchToHex(0.36, Math.min(c * 0.75, 0.12), h),
    tertiaryContainer: oklchToHex(0.95, Math.min(c * 0.16, 0.035), h),
    onTertiaryContainer: oklchToHex(0.49, Math.min(c, 0.16), h),
    disabledPrimary: oklchToHex(0.82, Math.min(c * 0.35, 0.06), h),
    sliderKeyPointForeground: "#ffffff",
  }
}
