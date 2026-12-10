import { act, cleanup, fireEvent, render, waitFor, within } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Home, Settings, Star } from "lucide-react"
import { useState, useSyncExternalStore, type ReactNode } from "react"
import { BackLayer } from "@orahako/ui-primitives"
import { toast } from "sonner"

import {
  validatePluginManifest,
  createObservableSource,
  type PluginNavigationContribution,
  type PluginNavigationService,
  type PluginPageContribution,
} from "@orahako/sdk"

import manifestJson from "../manifest.json"
import { MIUIX_CHROME_CSS } from "../src/chrome-styles"
import { AppearanceControls, MIUIX_SHELL_ID, type AppearanceControlsProps } from "../src/components/appearance-controls"
import { MobileNav } from "../src/components/mobile-nav"
import { DesktopSidebar } from "../src/components/desktop-sidebar"
import { MiuixShell, type MiuixShellProps } from "../src/miuix-shell"
import { buildMobileBottomTabs, buildSidebarGroups, isPagePrimary, resolveActivePageForLocation } from "../src/nav-helpers"
import { MiuixSettingsPage, type MiuixSettingsPageProps } from "../src/pages/miuix-settings-page"
import { MIUIX_INITIAL_STATE, miuixShellStore, type MiuixShellState } from "../src/store"
import type { ResolvedMiuixChrome } from "../src/types"

beforeAll(() => {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", ResizeObserverStub)
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => false,
    }),
  })
})

afterEach(() => {
  cleanup()
  delete document.documentElement.dataset.orahakoShell
  document.documentElement.style.removeProperty("--mobile-bottom-nav-height")
})

const nav = (label: string, page: string, active = false) => ({
  id: page,
  pluginId: "demo.app",
  pageId: page,
  href: `/?plugin=demo.app&page=${page}`,
  label,
  icon: Home,
  isActive: active,
  onNavigate: () => {},
})

function makeChrome(overrides: Partial<ResolvedMiuixChrome> = {}): ResolvedMiuixChrome {
  return {
    activePage: undefined,
    title: "MIUIX",
    showBack: false,
    fullscreen: false,
    routeKey: "nav:0",
    groups: [],
    tabs: [nav("首页", "index", true), nav("设置", "settings")],
    tabsScope: "app",
    canRefresh: false,
    showThemeToggle: true,
    ...overrides,
  }
}

function makeProps(overrides: {
  state?: Partial<MiuixShellState>
  chrome?: Partial<ResolvedMiuixChrome>
  slotNames?: string[]
  onRefresh?: () => Promise<void> | void
} = {}) {
  const instance = miuixShellStore.create()
  const state = { ...MIUIX_INITIAL_STATE, ...overrides.state }
  const chrome = makeChrome(overrides.chrome)
  const props = {
    children: <div data-testid="page">page</div> as ReactNode,
    t: (key: string) => key,
    locale: "zh",
    renderSlot: (name: string) => {
      overrides.slotNames?.push(name)
      return null
    },
    renderSlotChain: (name: string, fallback: ReactNode) => {
      overrides.slotNames?.push(name)
      return fallback
    },
    useStore: <T,>(selector: (value: MiuixShellState) => T) => selector(state),
    actions: instance.actions,
    useLocation: () => ({ pathname: "/", search: "", href: "/" }),
    useUi: () => ({ pages: [], navigation: [], themes: [], shells: [] }),
    useNavRevision: () => 0,
    useBackgroundUrl: () => null,
    useAppearance: () => ({ colorMode: "system", resolvedColorMode: "light", isDark: false }),
    usePreference: () => ({}),
    resolveChrome: () => chrome,
    onRefresh: overrides.onRefresh ?? (async () => {}),
    onBack: () => {},
    onToggleColorMode: () => {},
    onOpenSettings: () => {},
    onOpenAppearance: () => {},
    onSelectShell: () => {},
    performHaptic: () => {},
    registerBackHandler: () => () => {},
    registerBackFallback: () => () => {},
    selectShell: () => {},
    renderPage: () => null,
  }
  return { props: props as unknown as MiuixShellProps, instance }
}

describe("shell-miuix manifest", () => {
  it("validates and declares the required services", () => {
    const manifest = validatePluginManifest(manifestJson)
    expect(manifest.id).toBe("community.shell.miuix")
    expect(manifest.kind).toBe("shell")
    expect(manifest.inject).toEqual(["ui", "slots", "router", "navigation", "i18n", "storage"])
    expect(manifest.formFactors).toEqual(["desktop", "mobile"])
  })
})

describe("miuix shell store", () => {
  it("starts from MIUIX defaults and applies bounded actions", () => {
    const instance = miuixShellStore.create()
    expect(instance.source.getSnapshot()).toEqual(MIUIX_INITIAL_STATE)
    instance.actions.setMobileNavStyle("classic")
    instance.actions.setSidebarWidth(999)
    instance.actions.setBackgroundOverlayOpacity(-20)
    instance.actions.setCardOpacity(10)
    instance.actions.setAccentMode("wallpaper")
    const next = instance.source.getSnapshot()
    expect(next.mobileNavStyle).toBe("classic")
    expect(next.sidebarWidth).toBe(360)
    expect(next.backgroundOverlayOpacity).toBe(0)
    expect(next.cardOpacity).toBe(50)
    expect(next.accentMode).toBe("wallpaper")
    instance.actions.setCardStyle("glass")
    instance.actions.setCardOpacity(100)
    instance.actions.setSurfaceTintMode("tinted")
    instance.actions.setPageTransition("none")
    instance.actions.setCustomAccentHex("#00A88F")
    const styled = instance.source.getSnapshot()
    expect(styled.cardStyle).toBe("glass")
    expect(styled.cardOpacity).toBe(100)
    expect(styled.surfaceTintMode).toBe("tinted")
    expect(styled.pageTransition).toBe("none")
    expect(styled.customAccentHex).toBe("#00a88f")
    expect(miuixShellStore.spec.persist).toMatchObject({
      key: "miuix-shell-preferences",
      mode: "local",
      version: 3,
    })
    instance.actions.resetToDefaults()
    expect(instance.source.getSnapshot()).toEqual(MIUIX_INITIAL_STATE)
    instance.actions.setHasAppliedInitialTheme(true)
    instance.actions.resetToDefaults()
    expect(instance.source.getSnapshot()).toEqual({ ...MIUIX_INITIAL_STATE, hasAppliedInitialTheme: true })
    instance.dispose()
  })
})

describe("nav helpers", () => {
  const pages = [
    { id: "index", pluginId: "demo.app", title: "首页", primary: true },
    { id: "settings", pluginId: "demo.app", title: "设置" },
    { id: "about", pluginId: "demo.app", title: "关于", parent: "settings" },
  ] as unknown as PluginPageContribution[]
  const navigation = [
    { id: "home", pluginId: "demo.app", page: "index", title: "首页", icon: Home, group: "main" },
    { id: "prefs", pluginId: "demo.app", page: "settings", title: "设置", icon: Settings, group: "main" },
    { id: "profile", pluginId: "demo.app", page: "settings", title: "账户", icon: Star, group: "account" },
  ] as unknown as PluginNavigationContribution[]

  const navigationService = {
    resolve: () => undefined,
    primary: () => ({ pluginId: "demo.app", pageId: "index" }),
  } as unknown as PluginNavigationService

  it("resolves the active page from route, plugin, or primary landing", () => {
    const byPlugin = resolveActivePageForLocation(
      { pluginId: "demo.app" },
      pages,
      navigationService,
    )
    expect(byPlugin?.id).toBe("index")
    const byPrimary = resolveActivePageForLocation(
      {},
      pages,
      navigationService,
    )
    expect(byPrimary?.id).toBe("index")
    expect(isPagePrimary(pages[0], navigation)).toBe(true)
  })

  it("groups sidebar contributions and moves the account group last", () => {
    const groups = buildSidebarGroups({
      navigation,
      pages,
      activePage: pages[1],
      params: {},
      locale: "zh",
      i18n: { translate: (key: string) => key },
      groupLabel: (group: string) => group,
      formatHref: (pluginId: string, pageId: string) => `/?plugin=${pluginId}&page=${pageId}`,
      navigate: () => {},
    } as never)
    expect(groups.map((group) => group.group)).toEqual(["main", "account"])
    expect(groups[0]?.items.map((item) => item.id)).toEqual(["demo.app:home", "demo.app:prefs"])
    expect(groups[0]?.items[1]?.isActive).toBe(true)
  })

  it("lets plugin-scoped navigation replace app primary tabs", () => {
    const tabs = buildMobileBottomTabs({
      navigation: [
        ...(navigation as unknown[]),
        { id: "scoped", pluginId: "demo.app", page: "about", scope: "plugin", title: "关于", icon: Star },
      ] as never,
      pages,
      activePage: pages[2],
      params: {},
      locale: "zh",
      i18n: { translate: (key: string) => key },
      formatHref: (pluginId: string, pageId: string) => `/?plugin=${pluginId}&page=${pageId}`,
      navigate: () => {},
    } as never)
    expect(tabs.scope).toBe("plugin")
    expect(tabs.tabs.map((tab) => tab.id)).toEqual(["demo.app:scoped"])
    expect(tabs.tabs[0]?.isActive).toBe(true)
  })
})

describe("miuix shell rendering", () => {
  it("renders plugin section tabs in the header so they stay reachable on desktop", () => {
    const onNavigate = vi.fn()
    const { props } = makeProps({
      chrome: {
        tabsScope: "plugin",
        tabs: [{ ...nav("发现", "plugins", true), onNavigate }, nav("已安装", "plugins")],
      },
    })
    const view = render(<MiuixShell {...props} />)
    const tabs = view.getByRole("navigation", { name: "MIUIX" })
    expect(within(tabs).getAllByRole("link").map((link) => link.textContent)).toEqual(["发现", "已安装"])
    const active = within(tabs).getByRole("link", { name: "发现" })
    expect(active.getAttribute("aria-current")).toBe("page")
    expect(active.getAttribute("data-active")).toBe("true")
    expect(within(tabs).getByRole("link", { name: "已安装" }).getAttribute("aria-current")).toBeNull()
    fireEvent.click(active)
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it("leaves app primary tabs out of the header", () => {
    const { props } = makeProps()
    const view = render(<MiuixShell {...props} />)
    expect(view.queryByRole("navigation", { name: "MIUIX" })).toBeNull()
  })

  it("renders every public slot and marks the document as MIUIX", () => {
    const slotNames: string[] = []
    const { props } = makeProps({ slotNames })
    const view = render(<MiuixShell {...props} />)
    expect(document.documentElement.dataset.orahakoShell).toBe("miuix")
    expect([...slotNames].sort()).toEqual(
      [
        "shell.activity",
        "shell.banner",
        "shell.gate",
        "shell.header.actions",
        "shell.header.below",
        "shell.overlay",
        "shell.sidebar.footer",
      ].sort(),
    )
    expect(view.getByTestId("page")).toBeTruthy()
    expect(view.container.querySelectorAll("style[data-miuix-tokens]")).toHaveLength(1)
  })

  it("inherits host primary tokens in host accent mode and overrides them in preset or custom mode", () => {
    const hostView = render(<MiuixShell {...makeProps({ state: { accentMode: "host" } }).props} />)
    const hostCss = hostView.container.querySelector("style[data-miuix-tokens]")?.textContent ?? ""
    expect(hostCss).not.toMatch(/\n\s*--primary:/)
    expect(hostCss).toContain("--m-color-primary: var(--primary);")
    hostView.unmount()

    const presetView = render(<MiuixShell {...makeProps({ state: { accentMode: "preset", presetAccentHex: "#ff6900" } }).props} />)
    const presetCss = presetView.container.querySelector("style[data-miuix-tokens]")?.textContent ?? ""
    expect(presetCss).toMatch(/--primary:\s*#/)
    expect(presetCss).not.toContain("--m-color-primary: var(--primary);")
  })

  it("exposes a quick MIUIX appearance shortcut in the top bar except on the settings page itself", () => {
    const onOpenAppearance = vi.fn()
    const { props } = makeProps()
    const view = render(<MiuixShell {...props} onOpenAppearance={onOpenAppearance} />)
    fireEvent.click(view.getByLabelText("appearance.title"))
    expect(onOpenAppearance).toHaveBeenCalledTimes(1)
    view.unmount()

    const selfView = render(
      <MiuixShell
        {...makeProps({
          chrome: {
            activePage: { id: "miuix-appearance", pluginId: "community.shell.miuix" } as PluginPageContribution,
          },
        }).props}
        onOpenAppearance={onOpenAppearance}
      />,
    )
    expect(selfView.queryByLabelText("appearance.title")).toBeNull()
  })

  it("exposes card material attributes on the shell root", () => {
    const { props } = makeProps({
      state: { cardStyle: "glass", blurEnabled: true, backgroundStyle: "overlay" },
    })
    const view = render(<MiuixShell {...props} />)
    const root = view.container.querySelector(".miuix-shell-root")
    expect(root?.getAttribute("data-card-style")).toBe("glass")
    expect(root?.getAttribute("data-card-blur")).toBe("true")
  })

  it("removes the shell attribute and nav height on unmount", () => {
    const { props } = makeProps()
    const view = render(<MiuixShell {...props} />)
    document.documentElement.style.setProperty("--mobile-bottom-nav-height", "64px")
    view.unmount()
    expect(document.documentElement.dataset.orahakoShell).toBeUndefined()
    expect(document.documentElement.style.getPropertyValue("--mobile-bottom-nav-height")).toBe("")
  })

  it("hides chrome only for fullscreen root pages", () => {
    const { props } = makeProps({ chrome: { fullscreen: true, title: "播放", activePage: { root: true } as PluginPageContribution } })
    const view = render(<MiuixShell {...props} />)
    const root = view.container.querySelector(".miuix-shell-root")
    expect(root?.getAttribute("data-fullscreen")).toBe("true")
    expect(view.container.querySelector(".miuix-topbar")).toBeNull()
    expect(view.container.querySelector(".miuix-sidebar")).toBeNull()
    expect(view.container.querySelector(".miuix-mobile-nav")).toBeNull()
  })

  it("keeps a compact back header for non-root fullscreen pages", () => {
    const { props } = makeProps({ chrome: { fullscreen: true, showBack: true, title: "播放" } })
    const view = render(<MiuixShell {...props} />)
    expect(view.container.querySelector(".miuix-topbar")?.getAttribute("data-variant")).toBe("compact")
    expect(view.getByLabelText("shell.back")).toBeTruthy()
    expect(view.container.querySelector(".miuix-mobile-nav")).toBeNull()
  })

  it("uses a compact header on secondary pages even when large titles are enabled", () => {
    const { props } = makeProps({ chrome: { showBack: true } })
    const view = render(<MiuixShell {...props} />)
    expect(view.container.querySelector(".miuix-topbar")?.getAttribute("data-variant")).toBe("compact")
    expect(document.documentElement.dataset.miuixLargeTitle).toBe("false")
  })

  it("honours the compact mobile header contract of a page", () => {
    const { props } = makeProps({
      chrome: {
        activePage: { id: "schedule", pluginId: "demo.app", mobileHeader: "compact" } as never,
      },
    })
    const view = render(<MiuixShell {...props} />)
    expect(view.container.querySelector(".miuix-topbar")?.getAttribute("data-variant")).toBe("compact")
  })

  it("shows the pull-refresh button only when the page supports it and tracks refreshing", async () => {
    let finish: (() => void) | undefined
    const onRefresh = () =>
      new Promise<void>((resolve) => {
        finish = resolve
      })
    const { props } = makeProps({
      chrome: {
        canRefresh: true,
        activePage: { id: "index", pluginId: "demo.app", pullRefresh: { onRefresh: () => {} } } as never,
      },
      onRefresh,
    })
    const view = render(<MiuixShell {...props} />)
    const button = view.getByLabelText("shell.refresh")
    expect(button.getAttribute("data-spinning")).toBe("false")
    fireEvent.click(button)
    expect(button.getAttribute("data-spinning")).toBe("true")
    finish?.()
    await waitFor(() => expect(button.getAttribute("data-spinning")).toBe("false"))
  })

  it("switches the top bar to compact when large titles are disabled", () => {
    const { props } = makeProps({ state: { largeTitleEnabled: false } })
    const view = render(<MiuixShell {...props} />)
    expect(view.container.querySelector(".miuix-topbar")?.getAttribute("data-variant")).toBe("compact")
    expect(document.documentElement.dataset.miuixLargeTitle).toBe("false")
  })

  it("toggles the desktop sidebar with Ctrl/Cmd+B", async () => {
    const { props, instance } = makeProps()
    const view = render(<MiuixShell {...props} />)
    expect(view.container.querySelector(".miuix-shell-root")?.getAttribute("data-sidebar")).toBe("expanded")
    fireEvent.keyDown(window, { key: "b", ctrlKey: true })
    await waitFor(() => expect(instance.source.getSnapshot().desktopSidebarMode).toBe("rail"))
  })

  it.each([undefined, true, false])("leaves pull gestures to the host when gesture is %s", (gesture) => {
    const onRefresh = vi.fn(async () => {})
    const { props } = makeProps({
      chrome: { canRefresh: true, activePage: { pullRefresh: { gesture, onRefresh } } as unknown as PluginPageContribution },
      onRefresh,
    })
    const view = render(<MiuixShell {...props} />)
    expect(view.getByLabelText("shell.refresh").getAttribute("data-pull-gesture")).toBe(gesture === false ? "false" : "true")
    const main = view.container.querySelector("main")!
    fireEvent.touchStart(main, { touches: [{ clientX: 0, clientY: 0 }] })
    fireEvent.touchEnd(main, { changedTouches: [{ clientX: 0, clientY: 120 }] })
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it("shows activation and settings shortcut on other shells and restore controls on the MIUIX shell", () => {
    const instance = miuixShellStore.create()
    const activateShell = vi.fn()
    const navigate = vi.fn()
    const base = {
      t: (key: string) => key,
      useStore: <T,>(selector: (value: MiuixShellState) => T) => selector(MIUIX_INITIAL_STATE),
      actions: instance.actions,
      navigate,
      restoreShell: () => {},
    }
    const view = render(
      <AppearanceControls
        {...({
          ...base,
          usePreference: () => ({ activeShell: "community.shell.default:default" }),
        } as unknown as AppearanceControlsProps)}
      />,
    )
    expect(view.container.querySelector(".miuix-controls")).toBeNull()
    view.rerender(
      <AppearanceControls
        {...({
          ...base,
          activateShell,
          usePreference: () => ({ activeShell: "community.shell.default:default" }),
        } as unknown as AppearanceControlsProps)}
      />,
    )
    expect(view.queryByRole("button", { name: "controls.restoreShell" })).toBeNull()
    fireEvent.click(view.getByRole("button", { name: "controls.open" }))
    expect(navigate).toHaveBeenCalledWith("miuix-appearance")
    fireEvent.click(view.getByRole("button", { name: "controls.activateShell" }))
    expect(activateShell).toHaveBeenCalledTimes(1)
    view.rerender(
      <AppearanceControls
        {...({
          ...base,
          activateShell,
          usePreference: () => ({ activeShell: MIUIX_SHELL_ID }),
        } as unknown as AppearanceControlsProps)}
      />,
    )
    expect(view.queryByRole("button", { name: "controls.activateShell" })).toBeNull()
    expect(view.getByRole("button", { name: "controls.open" })).toBeTruthy()
    expect(view.getByRole("button", { name: "controls.restoreShell" })).toBeTruthy()
    instance.dispose()
  })

  it("exposes all three mobile navigation label modes", () => {
    const tabs = [nav("首页", "index", true), nav("设置", "settings")]
    for (const mode of ["always", "selected", "icon-only"] as const) {
      const view = render(<MobileNav navLabel="Primary navigation" style="floating" labelMode={mode} tabs={tabs} onNavigate={() => {}} />)
      expect(view.container.querySelector(".miuix-mobile-nav")?.getAttribute("data-labels")).toBe(mode)
      expect(view.container.querySelector(".miuix-mobile-nav")?.getAttribute("data-style")).toBe("floating")
      expect(view.container.querySelectorAll(".miuix-mobile-tab-label")).toHaveLength(2)
      view.unmount()
    }
    const classic = render(<MobileNav navLabel="Primary navigation" style="classic" labelMode="always" tabs={tabs} onNavigate={() => {}} />)
    expect(classic.container.querySelector(".miuix-mobile-nav")?.getAttribute("data-style")).toBe("classic")
    classic.unmount()
  })

  it("places banners inside main and activity inside the fixed header", () => {
    const { props } = makeProps()
    const renderSlot = ((name: string) => <span data-testid={name}>{name}</span>) as MiuixShellProps["renderSlot"]
    const view = render(<MiuixShell {...props} renderSlot={renderSlot} />)
    expect(view.getByTestId("shell.banner").closest("main")).not.toBeNull()
    expect(view.getByTestId("shell.activity").closest("header")).not.toBeNull()
    expect(view.getByTestId("shell.activity").closest("main")).toBeNull()
  })

  it("does not vibrate on ordinary navigation", () => {
    const performHaptic = vi.fn()
    const onNavigate = vi.fn()
    const { props } = makeProps({ chrome: { tabs: [{ ...nav("首页", "index", true), onNavigate }] } })
    const view = render(<MiuixShell {...props} performHaptic={performHaptic} />)
    fireEvent.click(view.getByLabelText("首页"))
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(performHaptic).not.toHaveBeenCalled()
  })

  it("reserves the floating nav height plus its bottom gap and recalculates on style changes", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { height: this.classList.contains("miuix-mobile-nav") ? 60 : 0 } as DOMRect
    })
    const tabs = [nav("首页", "index", true)]
    const view = render(<MobileNav navLabel="Primary navigation" style="floating" labelMode="always" tabs={tabs} onNavigate={() => {}} />)
    const navElement = view.container.querySelector<HTMLElement>("nav")!
    navElement.style.bottom = "30px"
    fireEvent.resize(window)
    expect(document.documentElement.style.getPropertyValue("--mobile-bottom-nav-height")).toBe("90px")
    view.rerender(<MobileNav navLabel="Primary navigation" style="classic" labelMode="icon-only" tabs={tabs} onNavigate={() => {}} />)
    navElement.style.bottom = "0px"
    fireEvent.resize(window)
    expect(document.documentElement.style.getPropertyValue("--mobile-bottom-nav-height")).toBe("60px")
    view.unmount()
    expect(document.documentElement.style.getPropertyValue("--mobile-bottom-nav-height")).toBe("")
  })

  it("keeps appearance rows inside the host group without nesting another card", () => {
    const navigate = vi.fn()
    const restoreShell = vi.fn()
    const view = render(<AppearanceControls {...{
      t: (key: string) => key, usePreference: () => ({ activeShell: MIUIX_SHELL_ID }), navigate, restoreShell,
    } as unknown as AppearanceControlsProps} />)
    expect(view.container.querySelector('[data-slot="card"]')).toBeNull()
    fireEvent.click(view.getByRole("button", { name: "controls.open" }))
    fireEvent.click(view.getByRole("button", { name: "controls.restoreShell" }))
    expect(navigate).toHaveBeenCalledWith("miuix-appearance")
    expect(restoreShell).toHaveBeenCalledTimes(1)
  })

  it.each([true, false])("keeps Toast clear of mobile navigation (mobile=%s)", async (mobile) => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query === "(max-width: 767px)" ? mobile : query === "(min-width: 768px)" ? !mobile : false,
      media: query, onchange: null, addListener() {}, removeListener() {},
      addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
    }))
    const { props } = makeProps()
    const view = render(<MiuixShell {...props} />)
    act(() => { toast("Toast placement", { duration: Infinity }) })
    const toaster = await waitFor(() => view.getByText("Toast placement").closest<HTMLElement>('[data-sonner-toaster]')!)
    expect(toaster.getAttribute("data-y-position")).toBe(mobile ? "top" : "bottom")
    expect(toaster.getAttribute("data-x-position")).toBe(mobile ? "center" : "right")
    expect(toaster.style.getPropertyValue("--mobile-offset-top")).toBe("calc(var(--miuix-topbar-height, 52px) + 12px)")
    act(() => { toast.dismiss() })
  })

  it("updates home chrome when startup preferences change without a route change", () => {
    const preference = createObservableSource({ startupPage: "home" })
    const { props } = makeProps()
    const location = props.useLocation()
    const ui = props.useUi()
    const usePreference = () => useSyncExternalStore(preference.subscribe, preference.getSnapshot)
    const resolveChrome = () => makeChrome({ title: preference.getSnapshot().startupPage })
    const view = render(<MiuixShell {...props}
      useLocation={(() => location) as MiuixShellProps["useLocation"]}
      useUi={(() => ui) as MiuixShellProps["useUi"]}
      usePreference={usePreference as MiuixShellProps["usePreference"]} resolveChrome={resolveChrome} />)
    expect(view.container.querySelector(".miuix-topbar-title")?.textContent).toBe("home")
    act(() => preference.set({ startupPage: "schedule" }))
    expect(view.container.querySelector(".miuix-topbar-title")?.textContent).toBe("schedule")
  })
})

describe("navigation edge cases", () => {
  const pages = [
    { id: "index", pluginId: "demo.app", title: "Home" },
    { id: "child", pluginId: "demo.app", parent: "index" },
  ] as unknown as PluginPageContribution[]
  const navigationService = {
    resolve: () => undefined,
    primary: () => ({ pluginId: "demo.app", pageId: "index" }),
  } as unknown as PluginNavigationService

  it("does not borrow home chrome for an unknown route or plugin page", () => {
    expect(resolveActivePageForLocation({ route: "missing" }, pages, navigationService)).toBeUndefined()
    expect(resolveActivePageForLocation({ pluginId: "missing" }, pages, navigationService)).toBeUndefined()
    expect(resolveActivePageForLocation({ pluginId: "demo.app", pageId: "missing" }, pages, navigationService)).toBeUndefined()
  })

  it("keeps every section tab and selects by query parameters, including child pages", () => {
    const navigation = Array.from({ length: 6 }, (_, index) => ({
      id: `section-${index}`, pluginId: "demo.app", page: "index", scope: "plugin",
      title: `Section ${index}`, icon: Home, params: { section: index }, order: index,
    })) as PluginNavigationContribution[]
    const navigate = vi.fn()
    const result = buildMobileBottomTabs({
      navigation, pages, activePage: pages[1], params: { section: "5" }, locale: "en",
      i18n: { translate: (key: string) => key },
      formatHref: () => "/", navigate,
    })
    expect(result.tabs.map((tab) => tab.label)).toEqual(Array.from({ length: 6 }, (_, i) => `Section ${i}`))
    expect(result.tabs.filter((tab) => tab.isActive).map((tab) => tab.id)).toEqual(["demo.app:section-5"])
    result.tabs[5]?.onNavigate()
    expect(navigate).toHaveBeenCalledWith("demo.app", "index", { section: 5 })
  })

  it("recognizes each app primary page, not only the global landing page", () => {
    const navigation = [{ pluginId: "demo.app", page: "child", primary: true }] as PluginNavigationContribution[]
    expect(isPagePrimary(pages[1], navigation)).toBe(true)
    expect(isPagePrimary(pages[0], navigation)).toBe(false)
  })

  it("retains custom sidebar groups, order, and a single matching section", () => {
    const navigation = [
      { id: "late", page: "index", group: "main", order: 30 },
      { id: "selected", page: "index", group: "custom", order: 20, params: { section: 2 } },
      { id: "first", page: "index", group: "main", order: 10 },
      { id: "account", page: "index", group: "account" },
      { id: "missing", page: "missing", group: "custom" },
    ].map((item) => ({ ...item, pluginId: "demo.app", title: item.id, icon: Home })) as PluginNavigationContribution[]
    const groups = buildSidebarGroups({
      navigation, pages, activePage: pages[1], params: { section: "2" }, locale: "en",
      i18n: { translate: (key: string) => key }, groupLabel: (group) => group,
      formatHref: () => "/", navigate: () => {},
    })
    expect(groups.map((group) => group.group)).toEqual(["main", "custom", "account"])
    expect(groups[0]?.items.map((item) => item.title)).toEqual(["first", "late"])
    expect(groups.flatMap((group) => group.items).filter((item) => item.isActive).map((item) => item.title)).toEqual(["selected"])
  })
})

describe("shell interaction edge cases", () => {
  it("dismisses an overlay through the hardware back stack", () => {
    const handlers: (() => void)[] = []
    function Overlay() {
      const [open, setOpen] = useState(true)
      return <BackLayer enabled={open} onBack={() => setOpen(false)}>
        {open && <div role="dialog">Overlay content</div>}
      </BackLayer>
    }
    const { props } = makeProps({ chrome: { showBack: true } })
    const view = render(<MiuixShell {...props} registerBackHandler={(handler) => {
      handlers.push(handler)
      return () => { handlers.splice(handlers.indexOf(handler), 1) }
    }}><Overlay /></MiuixShell>)
    expect(view.queryByRole("dialog")).not.toBeNull()
    act(() => handlers.at(-1)?.())
    expect(view.queryByRole("dialog")).toBeNull()
  })

  it("releases the back fallback and document layout state when switching shells", () => {
    const release = vi.fn()
    const { props } = makeProps()
    const view = render(<MiuixShell {...props} registerBackFallback={() => release} />)
    view.unmount()
    expect(release).toHaveBeenCalledTimes(1)
    expect(document.documentElement.dataset.miuixLargeTitle).toBeUndefined()
    expect(document.documentElement.dataset.miuixCollapsed).toBeUndefined()
    expect(document.documentElement.style.getPropertyValue("--miuix-topbar-height")).toBe("")
  })

  it("allows refresh after rejection and prevents overlapping refreshes", async () => {
    const onRefresh = vi.fn().mockRejectedValueOnce(new Error("network unavailable")).mockResolvedValue(undefined)
    const { props } = makeProps({ chrome: { canRefresh: true }, onRefresh })
    const view = render(<MiuixShell {...props} />)
    const button = view.getByLabelText("shell.refresh")
    fireEvent.click(button)
    fireEvent.click(button)
    expect(onRefresh).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(button.getAttribute("data-spinning")).toBe("false"))
    fireEvent.click(button)
    await waitFor(() => expect(onRefresh).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(button.getAttribute("data-spinning")).toBe("false"))
  })

  it("does not let an old page refresh clear the new page's busy state", async () => {
    const oldRefresh = Promise.withResolvers<void>()
    const newRefresh = Promise.withResolvers<void>()
    const { props } = makeProps({
      chrome: { canRefresh: true },
      onRefresh: () => oldRefresh.promise,
    })
    const view = render(<MiuixShell {...props} />)
    fireEvent.click(view.getByLabelText("shell.refresh"))
    view.rerender(<MiuixShell {...props}
      resolveChrome={() => makeChrome({ canRefresh: true, routeKey: "new-page" })}
      onRefresh={() => newRefresh.promise}
    />)
    const button = view.getByLabelText("shell.refresh")
    expect(button.getAttribute("data-spinning")).toBe("false")
    fireEvent.click(button)
    await act(async () => oldRefresh.resolve())
    expect(button.getAttribute("data-spinning")).toBe("true")
    await act(async () => newRefresh.resolve())
    expect(button.getAttribute("data-spinning")).toBe("false")
  })

  it("switches desktop sidebar from the visible header control", () => {
    const { props, instance } = makeProps()
    const view = render(<MiuixShell {...props} />)
    fireEvent.click(view.getByLabelText("shell.closeMenu"))
    expect(instance.source.getSnapshot().desktopSidebarMode).toBe("rail")
    instance.dispose()
  })

  it("cancels sidebar drag listeners on unmount and starts from the latest width", () => {
    const onResize = vi.fn()
    const props = { appName: "MIUIX", mode: "expanded" as const, width: 268, groups: [], footer: null, onNavigate: () => {}, onResize }
    const view = render(<DesktopSidebar navLabel="Sidebar navigation" resizeLabel="Resize sidebar" {...props} />)
    view.rerender(<DesktopSidebar navLabel="Sidebar navigation" resizeLabel="Resize sidebar" {...props} width={320} />)
    fireEvent(view.getByRole("separator"), new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 320 }))
    fireEvent(window, new MouseEvent("pointerup"))
    expect(onResize).toHaveBeenLastCalledWith(320)
    onResize.mockClear()
    fireEvent(view.getByRole("separator"), new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 320 }))
    view.unmount()
    fireEvent(window, new MouseEvent("pointermove", { clientX: 350 }))
    fireEvent(window, new MouseEvent("pointerup"))
    expect(onResize).not.toHaveBeenCalled()
  })

  it("resizes the desktop sidebar using the keyboard", () => {
    const onResize = vi.fn()
    const view = render(<DesktopSidebar navLabel="Sidebar navigation" resizeLabel="Resize sidebar" appName="MIUIX" mode="expanded" width={268} groups={[]}
      footer={null} onNavigate={() => {}} onResize={onResize} />)
    fireEvent.keyDown(view.getByRole("separator"), { key: "ArrowRight" })
    expect(onResize).toHaveBeenLastCalledWith(276)
    fireEvent.keyDown(view.getByRole("separator"), { key: "End" })
    expect(onResize).toHaveBeenLastCalledWith(360)
  })

  it("renders a single-preview theme picker on the host theme route that requires explicit confirmation", () => {
    const { props } = makeProps({
      chrome: {
        activePage: {
          pluginId: "orahako.shell",
          id: "theme",
          route: "theme",
          title: "界面主题",
          component: () => null,
          generation: 0,
        },
        showBack: true,
      },
    })
    const uiSource = createObservableSource({
      pages: [],
      navigation: [],
      shells: [],
      themes: [
        { pluginId: "community.shell.miuix", id: "pengpai-blue", name: "MIUIX · 澎湃蓝", css: ":root { --primary: #3482ff; }" },
        { pluginId: "community.shell.miuix", id: "xiaomi-orange", name: "MIUIX · 小米橙", css: ":root { --primary: #ff6900; }" },
        { pluginId: "third.party", id: "forest", name: "Forest Green", css: ":root { --primary: #2e8b57; --primary-foreground: #ffffff; }" },
      ],
    })
    const preferenceSource = createObservableSource({ activeTheme: "community.shell.miuix:pengpai-blue" })
    const onConfirmHostTheme = vi.fn()
    const view = render(
      <MiuixShell
        {...props}
        useUi={<R,>(selector?: (v: ReturnType<typeof uiSource.getSnapshot>) => R) => {
          const v = useSyncExternalStore(uiSource.subscribe, uiSource.getSnapshot)
          return selector ? selector(v) : v as R
        }}
        usePreference={<R,>(selector?: (v: ReturnType<typeof preferenceSource.getSnapshot>) => R) => {
          const v = useSyncExternalStore(preferenceSource.subscribe, preferenceSource.getSnapshot)
          return selector ? selector(v) : v as R
        }}
        onConfirmHostTheme={onConfirmHostTheme}
      />,
    )

    expect(view.queryByTestId("page")).toBeNull()
    expect(view.getAllByTestId("miuix-theme-preview-stage")).toHaveLength(1)
    expect(view.getByTestId("miuix-theme-preview-name").textContent).toBe("MIUIX · 澎湃蓝")
    expect(view.getByTestId("miuix-theme-preview-status").textContent).toBe("themePicker.badgeCurrent")
    const confirmButton = () => view.getByTestId("miuix-theme-confirm") as HTMLButtonElement
    expect(confirmButton().disabled).toBe(true)

    fireEvent.click(view.getByRole("button", { name: "MIUIX · 小米橙" }))
    expect(view.getByTestId("miuix-theme-preview-name").textContent).toBe("MIUIX · 小米橙")
    expect(view.getByTestId("miuix-theme-preview-status").textContent).toBe("themePicker.badgePreview")
    expect(confirmButton().disabled).toBe(false)
    expect(onConfirmHostTheme).not.toHaveBeenCalled()

    fireEvent.click(view.getByTestId("miuix-theme-reset-preview"))
    expect(view.getByTestId("miuix-theme-preview-name").textContent).toBe("MIUIX · 澎湃蓝")
    expect(confirmButton().disabled).toBe(true)

    fireEvent.click(view.getByRole("button", { name: "themePicker.customSwatch" }))
    expect(view.getByRole("textbox", { name: "background.customHex" })).toBeTruthy()
    fireEvent.change(view.getByRole("textbox", { name: "background.customHex" }), { target: { value: "#7c5cff" } })
    expect(view.getByTestId("miuix-theme-preview-name").textContent).toContain("#7C5CFF")
    expect(onConfirmHostTheme).not.toHaveBeenCalled()

    fireEvent.click(confirmButton())
    expect(onConfirmHostTheme).toHaveBeenCalledTimes(1)
    expect(onConfirmHostTheme).toHaveBeenLastCalledWith({
      themeId: "community.shell.miuix:custom",
      customHex: "#7c5cff",
    })
  })

  it("uses solid opaque mobile tab icon color and font-scale-safe chip/slider layout styles", () => {
    expect(MIUIX_CHROME_CSS).toContain("color: color-mix(in srgb, var(--m-color-on-surface) 58%, var(--m-color-surface-container-low));")
    expect(MIUIX_CHROME_CSS).toContain("min-height: 26px;")
    expect(MIUIX_CHROME_CSS).toContain("white-space: nowrap;")
    expect(MIUIX_CHROME_CSS).toContain(".miuix-slider-header")
    expect(MIUIX_CHROME_CSS).not.toContain("float: right;")
  })

  it("provides shell style context to MiuixSettingsPage inside MiuixShell without duplicating settings style tags", () => {
    const { props, instance } = makeProps()
    const settingsProps = {
      useStore: <T,>(selector: (value: MiuixShellState) => T) => selector(MIUIX_INITIAL_STATE),
      actions: instance.actions,
      useBackgroundUrl: () => null,
      useAppearance: () => ({ colorMode: "system", resolvedColorMode: "light", isDark: false }),
      saveBackground: vi.fn(async () => true),
      removeBackground: vi.fn(async () => {}),
      t: (key: string) => key,
    } as unknown as MiuixSettingsPageProps
    const view = render(
      <MiuixShell {...props}>
        <MiuixSettingsPage {...settingsProps} />
      </MiuixShell>,
    )
    expect(view.container.querySelector("style[data-miuix-shell-styles]")).not.toBeNull()
    expect(view.container.querySelector("style[data-miuix-settings-tokens]")).toBeNull()
    expect(view.container.querySelector("style[data-miuix-settings-skin]")).toBeNull()
    expect(view.container.querySelector("style[data-miuix-settings-styles]")).toBeNull()
    instance.dispose()
  })

  it("docks the account (plugins) sidebar group at the bottom above the footer like native", () => {
    const groups = [
      {
        group: "main",
        label: "主页",
        items: [
          { id: "demo.app:home", pluginId: "demo.app", pageId: "index", title: "总览", href: "/?plugin=demo.app&page=index", icon: Home, group: "main", isActive: true, onNavigate: () => {} },
        ],
      },
      {
        group: "account",
        label: "账户",
        items: [
          { id: "orahako.plugin-manager:plugins", pluginId: "orahako.plugin-manager", pageId: "plugins", title: "插件", href: "/?plugin=orahako.plugin-manager&page=plugins", icon: Star, group: "account", isActive: false, onNavigate: () => {} },
        ],
      },
    ]
    const view = render(
      <DesktopSidebar
        navLabel="Sidebar navigation"
        resizeLabel="Resize sidebar"
        appName="酸橙盒"
        mode="expanded"
        width={268}
        groups={groups}
        footer={<div data-testid="sidebar-footer">个人资料</div>}
        onNavigate={() => {}}
        onResize={() => {}}
      />,
    )
    const content = view.container.querySelector(".miuix-sidebar-content")!
    const renderedGroups = [...content.children]
    expect(renderedGroups.map((el) => el.getAttribute("data-group"))).toEqual(["main", "account"])
    const accountGroup = renderedGroups[1]!
    expect(accountGroup.classList.contains("miuix-sidebar-account")).toBe(true)
    expect(accountGroup.querySelector(".miuix-sidebar-separator")).not.toBeNull()
    expect(accountGroup.querySelector(".miuix-sidebar-label")).toBeNull()
    expect(accountGroup.textContent).toBe("插件")
    expect(view.getByTestId("sidebar-footer").closest(".miuix-sidebar-footer")).not.toBeNull()
    expect(view.getByRole("separator").classList.contains("miuix-sidebar-resize")).toBe(true)

    expect(MIUIX_CHROME_CSS).toMatch(/\.miuix-sidebar-content\s*\{[^}]*flex:\s*1 1 0%;[^}]*overflow-y:\s*auto;/s)
    expect(MIUIX_CHROME_CSS).toMatch(/\.miuix-sidebar-account\s*\{[^}]*margin-top:\s*auto;/s)
    const footerRule = MIUIX_CHROME_CSS.match(/\.miuix-sidebar-footer\s*\{[^}]*\}/)?.[0] ?? ""
    expect(footerRule).toContain("flex: none;")
    expect(footerRule).not.toContain("margin-top: auto;")
  })

  it("applies floating sidebar style, ambient glow, custom radius, and scroll blur shedding", () => {
    vi.useFakeTimers()
    try {
      const { props } = makeProps({
        state: { sidebarStyle: "floating", ambientGlow: true, radiusBasePx: 20, blurEnabled: true },
      })
      const view = render(<MiuixShell {...props} />)
      const root = view.container.querySelector<HTMLElement>(".miuix-shell-root")!
      const bg = view.container.querySelector<HTMLElement>(".miuix-background")!
      const sidebar = view.container.querySelector<HTMLElement>(".miuix-sidebar")!
      const tokensStyle = view.container.querySelector("style[data-miuix-tokens]")?.textContent ?? ""

      expect(root.getAttribute("data-sidebar-style")).toBe("floating")
      expect(sidebar.getAttribute("data-sidebar-style")).toBe("floating")
      expect(sidebar.querySelector(".miuix-sidebar-app-icon svg")).not.toBeNull()
      expect(bg.getAttribute("data-glow")).toBe("true")
      expect(tokensStyle).toContain("--m-radius-base: 20px;")

      expect(root.dataset.scrolling).toBeUndefined()
      fireEvent.scroll(window)
      expect(root.dataset.scrolling).toBe("true")
      act(() => { vi.advanceTimersByTime(170) })
      expect(root.dataset.scrolling).toBeUndefined()
      view.unmount()

      const noBlur = render(<MiuixShell {...makeProps({ state: { blurEnabled: false, ambientGlow: false, sidebarStyle: "docked" } }).props} />)
      const noBlurRoot = noBlur.container.querySelector<HTMLElement>(".miuix-shell-root")!
      expect(noBlurRoot.getAttribute("data-sidebar-style")).toBe("docked")
      expect(noBlur.container.querySelector(".miuix-background")?.getAttribute("data-glow")).toBe("false")
      fireEvent.scroll(window)
      expect(noBlurRoot.dataset.scrolling).toBeUndefined()
    } finally {
      vi.useRealTimers()
    }
  })
})
