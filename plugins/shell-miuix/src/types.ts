import type { PluginPageContribution } from "@orahako/sdk"

import type { ShellMobileTab, ShellSidebarGroup } from "./nav-helpers"

export interface ResolvedMiuixChrome {
  readonly activePage: PluginPageContribution | undefined
  readonly title: string
  readonly showBack: boolean
  readonly fullscreen: boolean
  readonly routeKey: string
  readonly groups: readonly ShellSidebarGroup[]
  readonly tabs: readonly ShellMobileTab[]
  /** Which navigation set `tabs` belongs to: app primary tabs or the active plugin's section tabs. */
  readonly tabsScope: "app" | "plugin"
  readonly canRefresh: boolean
  readonly showThemeToggle: boolean
  readonly refresh?: () => Promise<void> | void
}
