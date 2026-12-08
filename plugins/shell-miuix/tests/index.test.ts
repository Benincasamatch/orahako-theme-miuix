import { Home, Settings } from "lucide-react"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  Context,
  createObservableSource,
  formatRouteHref,
  parseRouteLocation,
  type ObservableSource,
  type PluginHostPreferenceSnapshot,
  type PluginNavigationContribution,
  type PluginPageContribution,
  type PluginUIServiceSnapshot,
  type RouterBackFallback,
  type RouteTargetInput,
} from "@orahako/sdk"

import { miuixShellPlugin } from "../src/index"
import type { MiuixShellProps } from "../src/miuix-shell"

const pages: readonly PluginPageContribution[] = [
  { pluginId: "demo.home", id: "index", route: "home", title: "Home", primary: true, component: () => null, generation: 0 },
  { pluginId: "demo.tools", id: "index", route: "tools", title: "Tools", component: () => null, generation: 0 },
  { pluginId: "demo.tools", id: "detail", route: "detail", title: "Detail", component: () => null, generation: 0 },
  { pluginId: "demo.tools", id: "child", route: "child", title: "Child", parent: "index", component: () => null, generation: 0 },
  { pluginId: "demo.tools", id: "root", route: "root", title: "Root", root: true, parent: "detail", component: () => null, generation: 0 },
  { pluginId: "demo.tools", id: "alias-parent", route: "alias-parent", title: "Alias", parent: "home", component: () => null, generation: 0 },
  { pluginId: "demo.tools", id: "missing-parent", route: "missing-parent", title: "Missing parent", parent: "missing", component: () => null, generation: 0 },
]
const navigation: readonly PluginNavigationContribution[] = [
  { pluginId: "demo.home", id: "home", page: "index", title: "Home", primary: true, group: "main", icon: Home },
  { pluginId: "demo.tools", id: "tools", page: "index", title: "Tools", primary: true, group: "extras", params: { section: 5 }, icon: Settings },
]
const disposePlugins: (() => void)[] = []

afterEach(() => {
  for (const dispose of disposePlugins.splice(0)) dispose()
})

function applyShell(options: {
  readonly route?: string
  readonly basePath?: string
  readonly preference?: PluginHostPreferenceSnapshot
  readonly startupPage?: string
  readonly defaultLanding?: string
  readonly defaultShell?: string
  readonly omitDefaultShell?: boolean
} = {}) {
  const context = new Context()
  const uiSource = createObservableSource<PluginUIServiceSnapshot>({ pages, navigation, themes: [], shells: [] })
  const locationSource = createObservableSource(parseRouteLocation(formatRouteHref({ route: options.route ?? "detail" }, options.basePath ?? "/app")))
  const preferenceSource = createObservableSource<PluginHostPreferenceSnapshot>(options.preference ?? {})
  const push = vi.fn<(target: RouteTargetInput) => void>()
  const replace = vi.fn<(target: RouteTargetInput) => void>()
  const setActiveShell = vi.fn<(shellId: string | undefined) => void>()
  let shellSpec: { readonly supportsThemes?: boolean; readonly inject?: () => unknown } | undefined
  let pageSpec: { readonly inject?: () => unknown } | undefined
  let settingsSpec: { readonly id: string; readonly order?: number; readonly inject?: () => unknown } | undefined
  let controlsSpec: { readonly inject?: () => unknown } | undefined
  const registeredThemeIds: string[] = []
  const registeredNavs: Array<{ readonly id: string; readonly group?: string; readonly primary?: boolean; readonly sidebar?: boolean }> = []
  let backFallback: RouterBackFallback | undefined

  context.set("storage", {
    local: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    secure: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
  })
  context.set("ui", {
    state: uiSource,
    registerPage: (spec: { readonly inject?: () => unknown }) => {
      pageSpec = spec
      return () => {}
    },
    registerNavigation: (item: { readonly id: string; readonly group?: string; readonly primary?: boolean; readonly sidebar?: boolean }) => {
      registeredNavs.push(item)
      return () => {}
    },
    registerTheme: (theme: { readonly id: string }) => {
      registeredThemeIds.push(theme.id)
      return () => {}
    },
    registerShell: (spec: { readonly supportsThemes?: boolean; readonly inject?: () => unknown }) => {
      shellSpec = spec
      return () => {}
    },
  })
  context.set("settings", {
    registerCategory: (spec: { readonly id: string; readonly order?: number; readonly inject?: () => unknown }) => {
      settingsSpec = spec
      return () => {}
    },
  })
  context.set("slots", {
    getSnapshot: () => ({ declarations: [], contributions: [] }),
    declare: () => () => {},
    inject: (_name: string, callback: () => (() => void) | void) => callback(),
    register: (spec: { readonly inject?: () => unknown }) => {
      controlsSpec = spec
      return () => {}
    },
  })
  context.set("router", {
    current: locationSource,
    push,
    replace,
    href: (target: RouteTargetInput) => formatRouteHref(target, options.basePath ?? "/app"),
    registerBackFallback: (fallback: RouterBackFallback) => {
      backFallback = fallback
      return () => { backFallback = undefined }
    },
  })
  context.set("navigation", {
    state: createObservableSource(0),
    resolve: (route: string) => {
      const page = pages.find((candidate) => candidate.route === route)
      return page ? { pluginId: page.pluginId, pageId: page.id, source: "page" } : undefined
    },
    primary: () => ({ pluginId: "demo.home", pageId: "index", source: "page" }),
  })
  context.set("i18n", { translate: (_pluginId: string, key: string) => key })
  const setActiveTheme = vi.fn<(themeId: string | undefined) => void>()
  context.set("packageRuntime", {
    preferenceState: preferenceSource,
    getStartupPage: () => options.startupPage,
    defaultLanding: () => options.defaultLanding,
    ...(options.omitDefaultShell ? {} : { defaultShell: () => options.defaultShell }),
    setActiveShell,
    setActiveTheme,
  })

  const plugin = context.plugin((ctx) => { miuixShellPlugin.apply(ctx, {}) })
  disposePlugins.push(() => plugin.dispose())
  const shell = shellSpec!.inject!() as Pick<
    MiuixShellProps,
    "resolveChrome" | "registerBackFallback" | "onOpenAppearance" | "onConfirmHostTheme"
  > & {
    readonly hooks: { readonly preference: ObservableSource<PluginHostPreferenceSnapshot> }
  }
  const page = pageSpec!.inject!() as {
    readonly setActiveTheme?: (themeId?: string) => void
    readonly activateShell?: () => void
  }
  const controls = controlsSpec!.inject!() as { readonly restoreShell: () => void; readonly activateShell?: () => void }
  shell.registerBackFallback()

  return {
    chrome: () => shell.resolveChrome(locationSource.getSnapshot(), uiSource.getSnapshot(), "en"),
    resolveChrome: shell.resolveChrome,
    backFallback: () => backFallback?.(),
    controls,
    page,
    shell,
    shellSpec,
    settingsSpec,
    registeredThemeIds,
    registeredNavs,
    preferenceSource,
    push,
    replace,
    setActiveShell,
    setActiveTheme,
  }
}

describe("shell page back navigation", () => {
  it("shows back and uses startup fallback for a non-primary page without a parent", () => {
    const app = applyShell({ preference: { startupPage: "tools" } })
    expect(app.chrome().showBack).toBe(true)
    expect(app.backFallback()).toEqual({ pluginId: "demo.tools", pageId: "index" })
  })

  it.each(["root", "home", "tools", "missing"])("does not show or resolve back for %s", (route) => {
    const app = applyShell({ route, preference: { startupPage: "tools" } })
    expect(app.chrome().showBack).toBe(false)
    expect(app.backFallback()).toBeUndefined()
  })

  it("prefers the same-plugin parent to the configured startup page", () => {
    const app = applyShell({ route: "child", preference: { startupPage: "home" } })
    expect(app.chrome().showBack).toBe(true)
    expect(app.backFallback()).toEqual({ pluginId: "demo.tools", pageId: "index" })
  })

  it("resolves a semantic parent outside the current plugin before startup", () => {
    const app = applyShell({ route: "alias-parent", preference: { startupPage: "tools" } })
    expect(app.backFallback()).toEqual({ pluginId: "demo.home", pageId: "index" })
  })

  it("falls back to startup when the declared parent is unavailable", () => {
    const app = applyShell({ route: "missing-parent", preference: { startupPage: "tools" } })
    expect(app.chrome().showBack).toBe(true)
    expect(app.backFallback()).toEqual({ pluginId: "demo.tools", pageId: "index" })
  })

  it.each([undefined, "missing"])("uses primary when startupPage is %s", (startupPage) => {
    const app = applyShell({ preference: { startupPage } })
    expect(app.backFallback()).toEqual({ pluginId: "demo.home", pageId: "index" })
  })

  it("does not return the active page as its own startup back fallback", () => {
    const app = applyShell({ route: "detail", preference: { startupPage: "detail" } })
    expect(app.backFallback()).toBeUndefined()
  })
})

describe("shell startup preferences", () => {
  it.each([
    { preference: { startupPage: "tools" }, startupPage: "home", defaultLanding: "detail", expected: "Tools" },
    { startupPage: "tools", defaultLanding: "home", expected: "Tools" },
    { defaultLanding: "tools", expected: "Tools" },
    { expected: "Home" },
    { preference: { startupPage: "missing" }, expected: "Home" },
  ])("uses the host preference/getter/default landing precedence: $expected", ({ expected, ...options }) => {
    const app = applyShell(options)
    const chrome = app.resolveChrome(parseRouteLocation("/app/"), { pages, navigation, themes: [], shells: [] }, "en")
    expect(chrome.title).toBe(expected)
  })

  it("reads updated startup preferences for home chrome and exhausted-history fallback", () => {
    const app = applyShell({ preference: { startupPage: "home" } })
    app.preferenceSource.set({ startupPage: "tools" })
    expect(app.resolveChrome(parseRouteLocation("/app/"), { pages, navigation, themes: [], shells: [] }, "en").activePage).toBe(pages[1])
    expect(app.backFallback()).toEqual({ pluginId: "demo.tools", pageId: "index" })
  })
})

describe("host-aware navigation links", () => {
  it.each(["/app", "/app/nested"])("uses router href under %s while keeping sidebar push and tab replace", (basePath) => {
    const app = applyShell({ route: "tools", basePath })
    const chrome = app.chrome()
    const sidebarItem = chrome.groups.flatMap((group) => group.items).find((item) => item.pluginId === "demo.tools")!
    const tab = chrome.tabs.find((item) => item.pluginId === "demo.tools")!
    expect(sidebarItem.href).toBe(`${basePath}/?plugin=demo.tools&page=index&section=5`)
    expect(tab.href).toBe(sidebarItem.href)

    sidebarItem.onNavigate()
    expect(app.push).toHaveBeenCalledWith({ pluginId: "demo.tools", pageId: "index", params: { section: 5 } })
    expect(app.replace).not.toHaveBeenCalled()
    tab.onNavigate()
    expect(app.replace).toHaveBeenCalledWith({ pluginId: "demo.tools", pageId: "index", params: { section: 5 } })
  })
})

describe("restoring the host default shell", () => {
  it("clears the shell override when the host has no default shell", () => {
    const app = applyShell()
    app.controls.restoreShell()
    expect(app.setActiveShell).toHaveBeenCalledWith(undefined)
  })

  it("clears the override when a minimal host omits defaultShell", () => {
    const app = applyShell({ omitDefaultShell: true })
    app.controls.restoreShell()
    expect(app.setActiveShell).toHaveBeenCalledWith(undefined)
  })

  it("selects the default shell identifier actually supplied by the host", () => {
    const app = applyShell({ defaultShell: "host.shell:default" })
    app.controls.restoreShell()
    expect(app.setActiveShell).toHaveBeenCalledWith("host.shell:default")
  })

  it("wires theme-capable shell registration, outer settings entries, theme activation, and shell activation", () => {
    const app = applyShell()
    expect(app.shellSpec?.supportsThemes).toBe(true)
    expect(app.registeredThemeIds.length).toBeGreaterThan(0)
    expect(app.settingsSpec).toMatchObject({ id: "miuix-appearance", order: 15 })
    expect(app.registeredNavs).toEqual([
      expect.objectContaining({ id: "miuix-appearance", group: "extras", primary: false, sidebar: true }),
    ])
    app.controls.activateShell?.()
    expect(app.setActiveShell).toHaveBeenCalledWith("community.shell.miuix:miuix")
    app.setActiveShell.mockClear()
    app.page.activateShell?.()
    expect(app.setActiveShell).toHaveBeenCalledWith("community.shell.miuix:miuix")
    app.page.setActiveTheme?.("community.shell.miuix:xiaomi-orange")
    expect(app.setActiveTheme).toHaveBeenCalledWith("community.shell.miuix:xiaomi-orange")
    app.shell.onOpenAppearance?.()
    expect(app.push).toHaveBeenCalledWith({ pluginId: "community.shell.miuix", pageId: "miuix-appearance" })
  })

  it("defaults the host theme to pengpai-blue on the first activation of the MIUIX shell", async () => {
    const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0))
    const fresh = applyShell()
    await flushPromises()
    expect(fresh.setActiveTheme).not.toHaveBeenCalled()
    fresh.preferenceSource.set({ activeShell: "community.shell.miuix:miuix" })
    expect(fresh.setActiveTheme).toHaveBeenCalledTimes(1)
    expect(fresh.setActiveTheme).toHaveBeenCalledWith("community.shell.miuix:pengpai-blue")

    fresh.preferenceSource.set({ activeShell: "community.shell.miuix:miuix", activeTheme: undefined })
    expect(fresh.setActiveTheme).toHaveBeenCalledTimes(1)

    const foreignTheme = applyShell({ preference: { activeShell: "community.shell.miuix:miuix", activeTheme: "third.party:rose" } })
    await flushPromises()
    expect(foreignTheme.setActiveTheme).toHaveBeenCalledTimes(1)
    expect(foreignTheme.setActiveTheme).toHaveBeenCalledWith("community.shell.miuix:pengpai-blue")

    const miuixTheme = applyShell({ preference: { activeShell: "community.shell.miuix:miuix", activeTheme: "community.shell.miuix:nebula-violet" } })
    await flushPromises()
    expect(miuixTheme.setActiveTheme).not.toHaveBeenCalled()
  })

  it("registers a custom host theme when confirmed and exposes custom confirmation on shell inject", () => {
    const app = applyShell()
    expect(app.registeredThemeIds).not.toContain("custom")
    app.shell.onConfirmHostTheme?.({
      themeId: "community.shell.miuix:custom",
      customHex: "#7c5cff",
    })
    expect(app.registeredThemeIds).toContain("custom")
    expect(app.setActiveTheme).toHaveBeenCalledWith("community.shell.miuix:custom")
    app.shell.onConfirmHostTheme?.({
      themeId: "community.shell.miuix:xiaomi-orange",
      presetHex: "#ff6900",
    })
    expect(app.setActiveTheme).toHaveBeenLastCalledWith("community.shell.miuix:xiaomi-orange")
  })
})
