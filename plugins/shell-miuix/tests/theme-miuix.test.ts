import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Card } from "@orahako/ui-primitives"
import {
  Context,
  createObservableSource,
  formatRouteHref,
  parseRouteLocation,
  type PluginThemeContribution,
  type PluginUIService,
  type PluginUIServiceSnapshot,
  type RouteTargetInput,
} from "@orahako/sdk"
import {
  MIUIX_ACCENT_PRESETS,
  MIUIX_DEFAULT_RADIUS_PX,
  MIUIX_DARK_COLORS,
  MIUIX_LIGHT_COLORS,
  deriveMiuixAccentTokens,
  parseHexToDynamicColorSeed,
} from "@miuix/core"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import miuixShellPlugin from "../src"

const themes: PluginThemeContribution[] = []
const shells: Array<{ id: string; supportsThemes?: boolean }> = []
const snapshot: PluginUIServiceSnapshot = { pages: [], navigation: [], themes, shells: [] }
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
const ui: PluginUIService = {
  state: { getSnapshot: () => snapshot, subscribe },
  getSnapshot: () => snapshot,
  subscribe,
  registerTheme(theme) {
    const contribution = { ...theme, pluginId: miuixShellPlugin.manifest.id }
    themes.push(contribution)
    for (const listener of listeners) listener()
    return () => {
      const index = themes.indexOf(contribution)
      if (index !== -1) themes.splice(index, 1)
      for (const listener of listeners) listener()
    }
  },
  registerPage: () => () => {},
  registerNavigation: () => () => {},
  registerShell(spec) {
    shells.push({ id: spec.id, supportsThemes: spec.supportsThemes })
    return () => {}
  },
}

let pluginScope: { dispose(): void } | undefined

beforeAll(async () => {
  const ctx = new Context()
  const location = createObservableSource(parseRouteLocation(formatRouteHref({ route: "home" }, "/app")))
  ctx.set("ui", ui)
  ctx.set("slots", {
    getSnapshot: () => ({ declarations: [], contributions: [] }),
    declare: () => () => {},
    inject: () => () => {},
    register: () => () => {},
  } as never)
  ctx.set("router", {
    current: location,
    push: () => {},
    replace: () => {},
    href: (target: RouteTargetInput) => formatRouteHref(target, "/app"),
    registerBackFallback: () => () => {},
  } as never)
  ctx.set("navigation", {
    state: createObservableSource(0),
    resolve: () => undefined,
    primary: () => undefined,
  } as never)
  ctx.set("i18n", { translate: (_pluginId: string, key: string) => key } as never)
  ctx.set("storage", {
    local: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    secure: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
  })
  pluginScope = ctx.plugin((pluginCtx) => {
    miuixShellPlugin.apply(pluginCtx as never, {})
  })
})

afterAll(() => {
  pluginScope?.dispose()
})

function themeFor(id: string): PluginThemeContribution {
  const theme = ui.getSnapshot().themes.find((candidate) => candidate.id === id)
  if (!theme) throw new Error(`Missing MIUIX theme: ${id}`)
  return theme
}

function withPreview(css: string, inspect: (doc: Document, win: Window) => void) {
  const frame = document.createElement("iframe")
  document.body.append(frame)
  try {
    const doc = frame.contentDocument!
    const win = frame.contentWindow!
    const style = doc.createElement("style")
    style.textContent = css
    doc.head.append(style)
    inspect(doc, win)
  } finally {
    frame.remove()
  }
}

describe("merged MIUIX themes inside community.shell.miuix", () => {
  it("registers every named preset and enables supportsThemes on the MIUIX shell", () => {
    expect(miuixShellPlugin.manifest).toMatchObject({
      id: "community.shell.miuix",
      kind: "shell",
      providerIndependent: true,
      formFactors: ["desktop", "mobile"],
    })
    expect(themes.map(({ id }) => id)).toEqual(MIUIX_ACCENT_PRESETS.map(({ id }) => id))
    for (const preset of MIUIX_ACCENT_PRESETS) {
      expect(themeFor(preset.id)).toMatchObject({
        pluginId: "community.shell.miuix",
        name: `MIUIX · ${preset.name}`,
      })
      expect(themeFor(preset.id).forcedColorMode).toBeUndefined()
    }
    expect(shells).toEqual([{ id: "miuix", supportsThemes: true }])
  })

  it.each(MIUIX_ACCENT_PRESETS)("renders $name light and dark palettes in a shell-free preview iframe", (preset) => {
    const seed = parseHexToDynamicColorSeed(preset.hex)!
    const light = preset.id === "pengpai-blue" ? MIUIX_LIGHT_COLORS : deriveMiuixAccentTokens(seed, "light")
    const dark = preset.id === "pengpai-blue" ? MIUIX_DARK_COLORS : deriveMiuixAccentTokens(seed, "dark")
    withPreview(themeFor(preset.id).css, (doc, win) => {
      const root = doc.documentElement
      expect(root.hasAttribute("data-orahako-shell")).toBe(false)
      let style = win.getComputedStyle(root)
      expect(style.getPropertyValue("--primary").trim()).toBe(light.primary)
      expect(style.getPropertyValue("--primary-foreground").trim()).toBe(light.onPrimary)
      expect(style.getPropertyValue("--m-color-surface").trim()).toBe(MIUIX_LIGHT_COLORS.surface)
      root.classList.add("dark")
      style = win.getComputedStyle(root)
      expect(style.getPropertyValue("--primary").trim()).toBe(dark.primary)
      expect(style.getPropertyValue("--primary-foreground").trim()).toBe(dark.onPrimary)
      expect(style.getPropertyValue("--m-color-surface").trim()).toBe(MIUIX_DARK_COLORS.surface)
    })
  })

  it("skins installed default-shell primitives inside previews without changing the parent document", () => {
    const parentPrimary = window.getComputedStyle(document.documentElement).getPropertyValue("--primary")
    withPreview(themeFor("pengpai-blue").css, (doc, win) => {
      doc.body.innerHTML = renderToStaticMarkup(createElement(Card))
      const card = doc.querySelector('[data-slot="card"]')!
      expect(win.getComputedStyle(card).borderRadius).toBe(`${MIUIX_DEFAULT_RADIUS_PX}px`)
      expect(document.querySelector('[data-orahako-shell="miuix"]')).toBeNull()
      expect(window.getComputedStyle(document.documentElement).getPropertyValue("--primary")).toBe(parentPrimary)
    })
  })
})
