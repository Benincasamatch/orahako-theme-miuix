import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Button, Card, Checkbox } from "@orahako/ui-primitives"
import { describe, expect, it } from "vitest"

import {
  accelerateEasing,
  decelerateEasing,
  buildMiuixPrimitivesSkinCss,
  buildMiuixTokensCss,
  deriveMiuixAccentTokens,
  extractPaletteFromRgba,
  folmeSpring,
  folmeSpringByResponse,
  formatDynamicSwatchColor,
  MIUIX_COLOR_KEYS,
  MIUIX_DARK_COLORS,
  MIUIX_LIGHT_COLORS,
  MIUIX_SPRINGS,
  normalizeHexColor,
  relativeLuminance,
  oklchToHex,
  parseHexToDynamicColorSeed,
  srgbToOklch,
} from "../src"

function cssDeclarations(css: string, element: Element = document.documentElement, dark = false): Map<string, string> {
  const root = document.documentElement
  const previousShell = root.getAttribute("data-orahako-shell")
  const previousDark = root.classList.contains("dark")
  root.setAttribute("data-orahako-shell", "miuix")
  root.classList.toggle("dark", dark)
  const style = document.createElement("style")
  style.textContent = css
  document.head.append(style)
  try {
    const declarations = new Map<string, string>()
    for (const rule of Array.from(style.sheet!.cssRules)) {
      if (rule.type !== 1) continue
      const cssRule = rule as CSSStyleRule
      if (!element.matches(cssRule.selectorText)) continue
      for (let index = 0; index < cssRule.style.length; index += 1) {
        const property = cssRule.style.item(index)
        declarations.set(property, cssRule.style.getPropertyValue(property))
      }
    }
    return declarations
  } finally {
    style.remove()
    root.classList.toggle("dark", previousDark)
    if (previousShell === null) root.removeAttribute("data-orahako-shell")
    else root.setAttribute("data-orahako-shell", previousShell)
  }
}

function contrast(background: string, foreground: string): number {
  const a = relativeLuminance(background)
  const b = relativeLuminance(foreground)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function composite(foreground: string, background: string, alpha: number): string {
  return `#${[1, 3, 5].map((offset) => {
    const front = Number.parseInt(foreground.slice(offset, offset + 2), 16)
    const back = Number.parseInt(background.slice(offset, offset + 2), 16)
    return Math.round(front * alpha + back * (1 - alpha)).toString(16).padStart(2, "0")
  }).join("")}`
}

describe("MIUIX tokens", () => {
  it("ships the complete 53-color semantic palette for light and dark", () => {
    expect(MIUIX_COLOR_KEYS).toHaveLength(53)
    expect(new Set(MIUIX_COLOR_KEYS).size).toBe(53)
    expect(Object.keys(MIUIX_LIGHT_COLORS).sort()).toEqual([...MIUIX_COLOR_KEYS].sort())
    expect(Object.keys(MIUIX_DARK_COLORS).sort()).toEqual([...MIUIX_COLOR_KEYS].sort())
    expect(MIUIX_LIGHT_COLORS.surface).toBe("#f2f4f8")
    expect(MIUIX_DARK_COLORS.surface).toBe("#000000")
    expect(MIUIX_DARK_COLORS.error).toBe("#f12522")
  })

  it("preserves white emphasis text without recoloring the canonical MIUIX brand", () => {
    expect(MIUIX_LIGHT_COLORS.primary).toBe("#3482ff")
    for (const palette of [MIUIX_LIGHT_COLORS, MIUIX_DARK_COLORS]) {
      for (const role of ["onPrimary", "onTertiary", "onError", "onSuccess", "onInfo"] as const) {
        expect(palette[role]).toBe("#ffffff")
      }
      expect(palette.tertiary).toBe(palette.primary)
      expect(palette.info).toBe(palette.primary)
      expect(palette.disabledOnPrimary.slice(0, 7)).toBe("#ffffff")
      for (const [background, foreground] of [
        ["primaryContainer", "onPrimaryContainer"],
        ["tertiaryContainer", "onTertiaryContainer"],
        ["errorContainer", "onErrorContainer"],
        ["warning", "onWarning"],
      ] as const) {
        expect(contrast(palette[background], palette[foreground])).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it("delivers white accent foregrounds to installed buttons and checkboxes in both modes", () => {
    const template = document.createElement("template")
    template.innerHTML = renderToStaticMarkup(createElement("div", null,
      createElement(Button, null, "Apply"), createElement(Checkbox, { checked: true })))
    document.body.append(template.content)
    const consumer = document.body.lastElementChild!
    try {
      for (const accentSeed of [undefined, { h: 100, c: 0.24 }, { h: 260, c: 0.2 }]) {
        const css = buildMiuixTokensCss({ accentSeed }) + buildMiuixPrimitivesSkinCss()
        for (const dark of [false, true]) {
          const variables = cssDeclarations(css, document.documentElement, dark)
          for (const name of ["button", "checkbox"]) {
            const control = consumer.querySelector(`[data-slot="${name}"]`)!
            const styles = cssDeclarations(css, control, dark)
            expect(styles.get("color")).toBe("var(--m-color-on-primary)")
            expect(variables.get("--m-color-on-primary")).toBe("#ffffff")
            expect(variables.get("--primary-foreground")).toBe("#ffffff")
            if (accentSeed) {
              expect(contrast(variables.get("--m-color-primary")!, variables.get("--m-color-on-primary")!)).toBeGreaterThanOrEqual(4.5)
            }
          }
          expect(variables.get("--m-color-info")).toBe(variables.get("--m-color-primary"))
          expect(variables.get("--foreground")).toBe(dark ? "#f2f2f2" : "#000000")
          expect(variables.get("--card-foreground")).toBe(dark ? "#f2f2f2" : "#000000")
        }
      }
    } finally {
      consumer.remove()
    }
  })

  it("keeps all schedule backgrounds readable with the host foreground and faded captions", () => {
    // Host schedule-mobile/tablet use text-foreground and /70 or /60, not primary-foreground.
    const course = document.createElement("button")
    const title = document.createElement("span")
    title.className = "text-foreground"
    course.append(title)
    document.body.append(course)
    const utilities = Array.from({ length: 8 }, (_, index) => `.bg-schedule-${index + 1} { background-color: var(--schedule-${index + 1}); }`).join("\n") +
      ".text-foreground { color: var(--foreground); }"
    try {
      for (const dark of [false, true]) {
        const css = buildMiuixTokensCss({ scope: "theme" }) + utilities
        const variables = cssDeclarations(css, document.documentElement, dark)
        for (let index = 1; index <= 8; index += 1) {
          course.className = `bg-schedule-${index}`
          const backgroundRole = cssDeclarations(css, course, dark).get("background-color")!
          const foregroundRole = cssDeclarations(css, title, dark).get("color")!
          const background = variables.get(backgroundRole.slice(4, -1))!
          const foreground = variables.get(foregroundRole.slice(4, -1))!
          for (const alpha of [1, 0.7, 0.6]) {
            expect(contrast(background, composite(foreground, background, alpha))).toBeGreaterThanOrEqual(4.5)
          }
          if (dark) expect(relativeLuminance(background)).toBeLessThan(0.05)
          else expect(relativeLuminance(background)).toBeGreaterThan(0.65)
        }
      }
    } finally {
      course.remove()
    }
  })

  it("weights wallpaper palette candidates by visible alpha coverage", () => {
    const pixels: number[] = []
    for (let index = 0; index < 40; index += 1) pixels.push(255, 0, 0, 128)
    for (let index = 0; index < 30; index += 1) pixels.push(0, 0, 255, 255)
    const [dominant] = extractPaletteFromRgba(pixels, 1)
    expect(dominant?.h).toBeGreaterThan(250)
    expect(dominant?.h).toBeLessThan(280)
  })

  it("emits a shell-scoped cascade and a theme-scoped cascade", () => {
    const shellCss = buildMiuixTokensCss({ scope: "shell" })
    expect(shellCss).toContain('html[data-orahako-shell="miuix"]')
    expect(shellCss).toContain("--m-color-primary")
    expect(shellCss).toContain("--m-text-title-large-size")

    const themeCss = buildMiuixTokensCss({ scope: "theme" })
    expect(themeCss).toContain(":root")
    expect(themeCss).toContain(".dark")
    expect(themeCss).not.toContain("data-orahako-shell")

    const settingsCss = buildMiuixTokensCss({ scope: "settings", cardStyle: "translucent", cardOpacity: 72 })
    expect(settingsCss).toContain("[data-miuix-settings-root]")
    expect(settingsCss).not.toContain(":root")
    expect(settingsCss).not.toContain("data-orahako-shell")
    expect(settingsCss).not.toContain("body {")

    const host = document.createElement("div")
    const root = document.createElement("section")
    root.setAttribute("data-miuix-settings-root", "")
    document.body.append(host, root)
    const style = document.createElement("style")
    style.textContent = settingsCss
    document.head.append(style)
    try {
      expect(getComputedStyle(host).getPropertyValue("--m-color-surface")).toBe("")
      expect(getComputedStyle(root).getPropertyValue("--m-color-surface").trim()).toBe(MIUIX_LIGHT_COLORS.surface)
      expect(getComputedStyle(root).getPropertyValue("--m-card-opacity").trim()).toBe("0.72")
      root.setAttribute("data-dark", "true")
      expect(getComputedStyle(root).getPropertyValue("--m-color-surface").trim()).toBe(MIUIX_DARK_COLORS.surface)
    } finally {
      style.remove()
      host.remove()
      root.remove()
    }
  })

  it("keeps host primary tokens only when requested", () => {
    const adaptive = buildMiuixTokensCss({ scope: "theme", preserveHostPrimary: true })
    expect(adaptive).not.toMatch(/--primary:/)
    expect(adaptive).toContain("--m-color-primary: var(--primary);")

    const fixed = buildMiuixTokensCss({ scope: "theme", accentSeed: parseHexToDynamicColorSeed("#3482ff") })
    expect(fixed).toMatch(/--primary:/)
  })

  it("uses the live host primary throughout adaptive controls in both modes", () => {
    const css = buildMiuixTokensCss({ scope: "theme", preserveHostPrimary: true })
    for (const dark of [false, true]) {
      const variables = cssDeclarations(css, document.documentElement, dark)
      expect(variables.get("--primary")).toBeUndefined()
      expect(variables.get("--sidebar-primary")).toBeUndefined()
      expect(variables.get("--sidebar-primary-foreground")).toBeUndefined()
      expect(variables.get("--m-color-primary")).toBe("var(--primary)")
      expect(variables.get("--m-color-on-primary")).toBe("var(--primary-foreground)")
      expect(variables.get("--m-color-control-active")).toBe("var(--primary)")
      expect(variables.get("--m-color-focus-ring")).toBe("var(--ring)")
      expect(variables.get("--m-color-tertiary-container")).toContain("var(--primary)")
    }
  })

  it("makes every wallpaper material solid when blur is disabled", () => {
    const card = document.createElement("div")
    card.className = "bg-card"
    document.body.append(card)
    try {
      for (const cardStyle of ["solid", "translucent", "glass"] as const) {
        const css = buildMiuixTokensCss({ scope: "shell", cardStyle, cardOpacity: 0.2, blurEnabled: false })
        expect(cssDeclarations(css).get("--card-bg-opacity")).toBe("1")
        const declarations = cssDeclarations(css, card)
        expect(declarations.get("background-color")).toBe("var(--card)")
        expect(declarations.get("backdrop-filter")).toBe("none")
      }
    } finally {
      card.remove()
    }
  })

  it("applies wallpaper material only to business cards outside floating surfaces", () => {
    const template = document.createElement("template")
    template.innerHTML = renderToStaticMarkup(createElement(Card, null, "Business card"))
    const card = template.content.firstElementChild!
    document.body.append(card)
    const floatingSlots = ["dialog-content", "drawer-content", "sheet-content", "popover-content", "dropdown-menu-content", "dropdown-menu-sub-content", "context-menu-content", "context-menu-sub-content", "select-content", "tooltip-content", "hover-card-content"]
    const floatingMarkers: Array<readonly [string, string]> = [
      ...floatingSlots.map((name) => ["data-slot", name] as const),
      ["role", "dialog"], ["role", "menu"], ["role", "listbox"], ["role", "tooltip"], ["data-sonner-toast", ""],
    ]
    try {
      for (const cardStyle of ["solid", "translucent", "glass"] as const) {
        const css = buildMiuixTokensCss({ cardStyle, cardOpacity: 72 })
        const business = cssDeclarations(css, card)
        expect(business.get("background-color")).toBe(cardStyle === "solid" ? "var(--card)" : "color-mix(in srgb, var(--card) calc(var(--card-bg-opacity, 0.72) * 100%), transparent)")
        expect(business.get("backdrop-filter")).toBe(cardStyle === "glass" ? "blur(18px) saturate(1.35)" : "none")
        for (const [attribute, value] of floatingMarkers) {
          const floating = document.createElement("div")
          floating.setAttribute(attribute, value)
          floating.className = "bg-card"
          const nestedCard = card.cloneNode(true) as Element
          floating.append(nestedCard)
          document.body.append(floating)
          try {
            for (const element of [floating, nestedCard]) {
              const declarations = cssDeclarations(css, element)
              expect(declarations.get("background-color")).toBeUndefined()
              expect(declarations.get("backdrop-filter")).toBeUndefined()
            }
          } finally {
            floating.remove()
          }
        }
      }
    } finally {
      card.remove()
    }
  })

  it("leaves host card opacity under host control in theme scope", () => {
    const css = buildMiuixTokensCss({ scope: "theme" })
    expect(cssDeclarations(css).get("--card-bg-opacity")).toBeUndefined()
  })

  it("tints surfaces only when requested and keeps derived overlays translucent", () => {
    const accentSeed = parseHexToDynamicColorSeed("#cf3452")
    const pure = cssDeclarations(buildMiuixTokensCss({ scope: "theme", accentSeed, surfaceTintMode: "pure" }))
    const tinted = cssDeclarations(buildMiuixTokensCss({ scope: "theme", accentSeed, surfaceTintMode: "tinted" }))
    expect(pure.get("--m-color-surface")).not.toContain("color-mix")
    expect(tinted.get("--m-color-surface")).toContain(pure.get("--m-color-primary"))
    for (const key of ["--m-color-ripple", "--m-color-focus-ring", "--m-color-surface-tint"]) {
      const overlay = pure.get(key)!
      expect(overlay.slice(0, 7)).toBe(pure.get("--m-color-primary"))
      expect(overlay).toMatch(/^#[0-9a-f]{8}$/)
      expect(Number.parseInt(overlay.slice(-2), 16)).toBeLessThan(255)
    }
  })

  it("emits progressively enhanced squircle corners", () => {
    const enabled = buildMiuixPrimitivesSkinCss({ scope: "shell", squircleEnabled: true })
    expect(enabled).toContain("@supports (corner-shape: squircle)")
    expect(enabled).toContain("corner-shape: superellipse(1.6)")
    const disabled = buildMiuixPrimitivesSkinCss({ scope: "shell", squircleEnabled: false })
    expect(disabled).not.toContain("corner-shape: superellipse(1.6)")
  })

  it("emits HyperOS motion, gradient, floating shadow, and selection tokens", () => {
    const css = buildMiuixTokensCss({ scope: "shell", radiusBasePx: 20 })
    const light = cssDeclarations(css, document.documentElement, false)
    const dark = cssDeclarations(css, document.documentElement, true)
    expect(light.get("--m-primary-gradient")).toContain("linear-gradient")
    expect(light.get("--m-shadow-floating")).toContain("rgba")
    expect(dark.get("--m-shadow-floating")).toContain("rgba(0, 0, 0")
    expect(light.get("--m-ease-spring")).toContain("cubic-bezier")
    expect(light.get("--m-ease-enter")).toContain("cubic-bezier")
    expect(light.get("--m-radius-base")).toBe("20px")
    expect(css).toContain("::selection")
  })
})

describe("dynamic color", () => {
  it("round-trips sRGB through OKLCH", () => {
    const oklch = srgbToOklch(52, 130, 255)
    expect(oklch.h).toBeGreaterThan(255)
    expect(oklch.h).toBeLessThan(275)
    const hex = oklchToHex(oklch.l, oklch.c, oklch.h)
    expect(hex).toMatch(/^#[0-9a-f]{6}$/)
    expect(normalizeHexColor("#ABC")).toBe("#aabbcc")
    const seed = parseHexToDynamicColorSeed("#3482ff")
    expect(seed).not.toBeNull()
    expect(seed?.h).toBeGreaterThan(250)
    expect(formatDynamicSwatchColor(seed ?? { h: 260, c: 0.15 })).toMatch(/^#[0-9a-f]{6}$/)
  })

  it("keeps accent text readable across the hue wheel in both modes", () => {
    for (const mode of ["light", "dark"] as const) {
      for (let h = 0; h < 360; h += 15) {
        for (const c of [0, 0.04, 0.15, 0.24]) {
          const accent = deriveMiuixAccentTokens({ h, c }, mode)
          expect(accent.onPrimary).toBe("#ffffff")
          expect(contrast(accent.primary, accent.onPrimary)).toBeGreaterThanOrEqual(4.5)
          expect(contrast(accent.primaryContainer, accent.onPrimaryContainer)).toBeGreaterThanOrEqual(4.5)
          expect(contrast(accent.tertiaryContainer, accent.onTertiaryContainer)).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })

  it("does not introduce chroma into a neutral seed", () => {
    const swatch = formatDynamicSwatchColor({ h: 260, c: 0 })
    expect(swatch.slice(1, 3)).toBe(swatch.slice(3, 5))
    expect(swatch.slice(3, 5)).toBe(swatch.slice(5, 7))
    expect(deriveMiuixAccentTokens({ h: 0, c: 0 })).toEqual(deriveMiuixAccentTokens({ h: 260, c: 0 }))
  })

  it("honors an empty palette request", () => {
    expect(extractPaletteFromRgba(new Uint8ClampedArray([240, 60, 60, 255]), 0)).toEqual([])
  })

  it("extracts separated hues and ignores transparent or near-neutral noise", () => {
    const pixels = new Uint8ClampedArray([
      240, 60, 60, 255,
      245, 70, 65, 255,
      40, 170, 90, 255,
      10, 10, 12, 255,
      255, 255, 255, 255,
      30, 30, 30, 10,
    ])
    const palette = extractPaletteFromRgba(pixels, 4)
    expect(palette.length).toBeGreaterThanOrEqual(2)
    expect(palette.length).toBeLessThanOrEqual(4)
    for (let i = 0; i < palette.length; i += 1) {
      for (let j = i + 1; j < palette.length; j += 1) {
        const a = palette[i]
        const b = palette[j]
        if (!a || !b) continue
        const distance = Math.abs(a.h - b.h)
        expect(Math.min(distance, 360 - distance)).toBeGreaterThanOrEqual(32)
      }
    }
  })
})

describe("folme spring", () => {
  it("derives damping from ratio and stiffness", () => {
    const spring = folmeSpring(0.9, 325)
    expect(spring.stiffness).toBe(325)
    expect(spring.damping).toBeCloseTo(2 * 0.9 * Math.sqrt(325), 5)
    expect(spring.mass).toBe(1)
  })

  it("maps response seconds to stiffness", () => {
    const spring = folmeSpringByResponse(1, 0.3)
    expect(spring.stiffness).toBeCloseTo((2 * Math.PI / 0.3) ** 2, 3)
    expect(spring.damping).toBeCloseTo(2 * Math.sqrt(spring.stiffness), 5)
    expect(MIUIX_SPRINGS.navCapsule.stiffness).toBeCloseTo((2 * Math.PI / 0.32) ** 2, 3)
    expect(MIUIX_SPRINGS.topBarHide.stiffness).toBeGreaterThan(MIUIX_SPRINGS.navCapsule.stiffness)
  })

  it("uses the MIUIX doubled factor for ease-in and ease-out", () => {
    expect(accelerateEasing(1)(0.5)).toBeCloseTo(0.25)
    expect(accelerateEasing(1.5)(0.5)).toBeCloseTo(0.125)
    expect(decelerateEasing(1)(0.5)).toBeCloseTo(0.75)
    expect(decelerateEasing(1.5)(0.5)).toBeCloseTo(0.875)
  })
})
