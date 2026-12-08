import { Home, Settings } from "lucide-react"
import { describe, expect, it, vi } from "vitest"
import {
  formatRouteHref,
  type PluginNavigationContribution,
  type PluginNavigationService,
  type PluginPageContribution,
} from "@orahako/sdk"

import { buildMobileBottomTabs, buildSidebarGroups, resolveActivePageForLocation } from "../src/nav-helpers"

const pages: readonly PluginPageContribution[] = [
  { pluginId: "demo.home", id: "index", route: "home", title: "Home", primary: true, component: () => null, generation: 0 },
  { pluginId: "demo.tools", id: "index", route: "tools", title: "Tools", primary: true, component: () => null, generation: 0 },
  { pluginId: "demo.tools", id: "detail", route: "detail", title: "Detail", parent: "index", component: () => null, generation: 0 },
]
const navigation: readonly PluginNavigationContribution[] = [
  { pluginId: "demo.home", id: "home", page: "index", title: "Home", group: "main", primary: true, icon: Home },
  { pluginId: "demo.tools", id: "tools", page: "index", title: "Tools", group: "extras", primary: true, icon: Settings },
]
const service: Pick<PluginNavigationService, "resolve" | "primary"> = {
  resolve: (route) => {
    const page = pages.find((candidate) => candidate.route === route)
    return page ? { pluginId: page.pluginId, pageId: page.id, source: "page" } : undefined
  },
  primary: () => ({ pluginId: "demo.home", pageId: "index", source: "page" }),
}

const commonInput = {
  navigation,
  pages,
  params: {},
  locale: "en" as const,
  i18n: { translate: (_pluginId: string, key: string) => key },
  formatHref: (pluginId: string, pageId: string) => formatRouteHref({ pluginId, pageId }, "/app"),
}

describe("startup page navigation", () => {
  it("uses the configured startup page for the unqualified application route", () => {
    const activePage = resolveActivePageForLocation({}, pages, service, "tools")
    expect(activePage).toBe(pages[1])

    const navigate = vi.fn()
    const result = buildMobileBottomTabs({ ...commonInput, activePage, navigate })
    expect(result.scope).toBe("app")
    expect(result.tabs.map((tab) => [tab.label, tab.isActive])).toEqual([["Home", false], ["Tools", true]])
    result.tabs[1]!.onNavigate()
    expect(navigate).toHaveBeenCalledWith("demo.tools", "index", undefined)

    const sidebar = buildSidebarGroups({ ...commonInput, activePage, navigate, groupLabel: (group) => group })
    expect(sidebar.flatMap((group) => group.items).filter((item) => item.isActive).map((item) => item.title)).toEqual(["Tools"])
    expect(sidebar[0]!.items[0]!.href).toBe("/app/?plugin=demo.home&page=index")
  })

  it.each([undefined, "", "unavailable"])("falls back to the primary landing when startupPage is %s", (startupPage) => {
    expect(resolveActivePageForLocation({}, pages, service, startupPage)).toBe(pages[0])
  })

  it("does not substitute startup chrome for an explicit route or missing page", () => {
    expect(resolveActivePageForLocation({ route: "detail" }, pages, service, "tools")).toBe(pages[2])
    expect(resolveActivePageForLocation({ pluginId: "demo.home" }, pages, service, "tools")).toBe(pages[0])
    expect(resolveActivePageForLocation({ route: "missing" }, pages, service, "tools")).toBeUndefined()
    expect(resolveActivePageForLocation({ pluginId: "demo.tools", pageId: "missing" }, pages, service, "tools")).toBeUndefined()
  })

  it("keeps plugin-scoped tabs when the configured startup plugin is active", () => {
    const activePage = resolveActivePageForLocation({}, pages, service, "tools")
    const result = buildMobileBottomTabs({
      ...commonInput,
      activePage,
      navigation: [
        ...navigation,
        { pluginId: "demo.tools", id: "overview", page: "index", scope: "plugin", title: "Overview", icon: Home },
        { pluginId: "demo.tools", id: "detail", page: "detail", scope: "plugin", title: "Detail", icon: Settings },
      ],
      navigate: vi.fn(),
    })
    expect(result.scope).toBe("plugin")
    expect(result.tabs.map((tab) => [tab.label, tab.isActive])).toEqual([["Overview", true], ["Detail", false]])
  })

  it("does not invent a landing when neither startup nor primary resolves", () => {
    expect(resolveActivePageForLocation({}, pages, { resolve: () => undefined, primary: () => undefined }, "missing")).toBeUndefined()
  })
})
