import {
  resolveContributionText,
  type PluginI18nService,
  type PluginLocale,
  type PluginNavigationContribution,
  type PluginAppNavigationDefinition,
  type PluginNavigationService,
  type PluginPageContribution,
  type PluginIcon,
} from "@orahako/sdk"

export interface ShellSidebarItem {
  readonly id: string
  readonly pluginId: string
  readonly pageId: string
  readonly title: string
  readonly href: string
  readonly icon: PluginIcon
  readonly group: string
  readonly isActive: boolean
  readonly onNavigate: () => void
}

export interface ShellSidebarGroup {
  readonly group: string
  readonly label: string
  readonly items: readonly ShellSidebarItem[]
}

export interface ShellMobileTab {
  readonly id: string
  readonly pluginId: string
  readonly pageId: string
  readonly label: string
  readonly href: string
  readonly icon: PluginIcon
  readonly badge?: PluginIcon
  readonly isActive: boolean
  readonly onNavigate: () => void
}

const GROUP_ORDER = ["main", "academic", "platform", "fees", "extras", "plugins", "account"] as const

function pageFor(
  pages: readonly PluginPageContribution[],
  pluginId: string,
  pageId: string
): PluginPageContribution | undefined {
  return pages.find((page) => page.pluginId === pluginId && page.id === pageId)
}

export function resolveActivePageForLocation(
  location: { readonly route?: string; readonly pluginId?: string; readonly pageId?: string },
  pages: readonly PluginPageContribution[],
  navigation: Pick<PluginNavigationService, "resolve" | "primary">,
  startupPage?: string
): PluginPageContribution | undefined {
  if (location.route) {
    const target = navigation.resolve(location.route)
    return target ? pageFor(pages, target.pluginId, target.pageId) : undefined
  }
  if (location.pluginId) {
    return pageFor(pages, location.pluginId, location.pageId ?? "index")
  }
  const target = (startupPage ? navigation.resolve(startupPage) : undefined) ?? navigation.primary()
  return target ? pageFor(pages, target.pluginId, target.pageId) : undefined
}

export function isPagePrimary(page: PluginPageContribution | undefined, navigation: readonly PluginNavigationContribution[]): boolean {
  return page !== undefined && (page.primary === true || navigation.some(
    (item) => item.scope !== "plugin" && item.primary === true && item.pluginId === page.pluginId && item.page === page.id,
  ))
}

export function resolvePageTitle(
  page: PluginPageContribution | undefined,
  locale: PluginLocale,
  i18n: Pick<PluginI18nService, "translate">
): string | undefined {
  if (!page) return undefined
  return resolveContributionText({
    dictionary: page.dictionary,
    key: page.titleKey,
    literal: page.title ?? page.id,
    locale,
    pluginId: page.pluginId,
    i18n,
  })
}

function activeNavigationItem(
  items: readonly PluginNavigationContribution[],
  pages: readonly PluginPageContribution[],
  activePage: PluginPageContribution | undefined,
  params: Readonly<Record<string, string>>,
): PluginNavigationContribution | undefined {
  let page = activePage
  const visited = new Set<string>()
  while (page && !visited.has(page.id)) {
    visited.add(page.id)
    let best: PluginNavigationContribution | undefined
    let specificity = -1
    for (const item of items) {
      if (item.pluginId !== page.pluginId || item.page !== page.id) continue
      const entries = Object.entries(item.params ?? {})
      if (entries.length > specificity && entries.every(([key, value]) => params[key] === String(value))) {
        best = item
        specificity = entries.length
      }
    }
    if (best) return best
    page = page.parent ? pageFor(pages, page.pluginId, page.parent) : undefined
  }
  const candidates = items.filter((item) => item.pluginId === activePage?.pluginId)
  return candidates.length === 1 && !candidates[0]?.params ? candidates[0] : undefined
}

export function buildMobileBottomTabs(input: {
  readonly navigation: readonly PluginNavigationContribution[]
  readonly pages: readonly PluginPageContribution[]
  readonly activePage: PluginPageContribution | undefined
  readonly params: Readonly<Record<string, string>>
  readonly locale: PluginLocale
  readonly i18n: Pick<PluginI18nService, "translate">
  readonly formatHref: (pluginId: string, pageId: string, params?: Readonly<Record<string, string | number>>) => string
  readonly navigate: (pluginId: string, pageId: string, params?: Readonly<Record<string, string | number>>) => void
}): { readonly scope: "app" | "plugin"; readonly tabs: readonly ShellMobileTab[] } {
  const pluginId = input.activePage?.pluginId
  const scoped = pluginId
    ? input.navigation.filter(
        (item) => item.scope === "plugin" && item.pluginId === pluginId && pageFor(input.pages, item.pluginId, item.page) !== undefined,
      )
    : []
  const appItems = input.navigation.filter(
    (item) => item.scope !== "plugin" && pageFor(input.pages, item.pluginId, item.page) !== undefined
  )
  const primaryApp = appItems.filter((item) => item.scope !== "plugin" && item.primary === true)
  const items = (scoped.length > 0 ? scoped : primaryApp).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const scope: "app" | "plugin" = scoped.length > 0 ? "plugin" : "app"
  const activeItem = activeNavigationItem(items, input.pages, input.activePage, input.params)

  const tabs: ShellMobileTab[] = []
  for (const item of items) {
    if (!item.page) continue
    const title = resolveContributionText({
      dictionary: pageFor(input.pages, item.pluginId, item.page)?.dictionary,
      key: item.titleKey,
      literal: item.title ?? pageFor(input.pages, item.pluginId, item.page)?.title ?? item.page,
      locale: input.locale,
      pluginId: item.pluginId,
      i18n: input.i18n,
    })
    const href = input.formatHref(item.pluginId, item.page, item.params)
    const isActive = item === activeItem
    tabs.push({
      id: `${item.pluginId}:${item.id}`,
      pluginId: item.pluginId,
      pageId: item.page,
      label: title,
      href,
      icon: item.icon,
      badge: item.badge,
      isActive,
      onNavigate: () => input.navigate(item.pluginId, item.page ?? "index", item.params),
    })
  }
  return { scope, tabs }
}

export function buildSidebarGroups(input: {
  readonly navigation: readonly PluginNavigationContribution[]
  readonly pages: readonly PluginPageContribution[]
  readonly activePage: PluginPageContribution | undefined
  readonly params: Readonly<Record<string, string>>
  readonly locale: PluginLocale
  readonly i18n: Pick<PluginI18nService, "translate">
  readonly groupLabel: (group: string) => string
  readonly formatHref: (pluginId: string, pageId: string, params?: Readonly<Record<string, string | number>>) => string
  readonly navigate: (pluginId: string, pageId: string, params?: Readonly<Record<string, string | number>>) => void
}): ShellSidebarGroup[] {
  const appNav = input.navigation.filter(
    (item): item is PluginNavigationContribution & PluginAppNavigationDefinition =>
      item.scope !== "plugin" && item.pluginId !== undefined && item.sidebar !== false
  )
  const itemsWithPage = appNav.filter((item) => pageFor(input.pages, item.pluginId, item.page) !== undefined)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const activeItem = activeNavigationItem(itemsWithPage, input.pages, input.activePage, input.params)

  const groups = new Map<string, ShellSidebarItem[]>()
  for (const item of itemsWithPage) {
    const title = resolveContributionText({
      dictionary: pageFor(input.pages, item.pluginId, item.page)?.dictionary,
      key: item.titleKey,
      literal: item.title ?? pageFor(input.pages, item.pluginId, item.page)?.title ?? item.page,
      locale: input.locale,
      pluginId: item.pluginId,
      i18n: input.i18n,
    })
    const isActive = item === activeItem
    const sidebarItem: ShellSidebarItem = {
      id: `${item.pluginId}:${item.id}`,
      pluginId: item.pluginId,
      pageId: item.page ?? "index",
      title,
      href: input.formatHref(item.pluginId, item.page ?? "index", item.params),
      icon: item.icon,
      group: item.group ?? "main",
      isActive,
      onNavigate: () => input.navigate(item.pluginId, item.page ?? "index", item.params),
    }
    const bucket = groups.get(sidebarItem.group) ?? []
    bucket.push(sidebarItem)
    groups.set(sidebarItem.group, bucket)
  }

  const result: ShellSidebarGroup[] = []
  const account = groups.get("account")
  const groupOrder = [...GROUP_ORDER.filter((group) => group !== "account"),
    ...Array.from(groups.keys()).filter((group) => !GROUP_ORDER.includes(group as typeof GROUP_ORDER[number])).sort()]
  for (const group of groupOrder) {
    if (group === "account") continue
    const items = groups.get(group)
    if (items && items.length > 0) {
      result.push({ group, label: input.groupLabel(group), items })
    }
  }
  if (account && account.length > 0) {
    result.push({ group: "account", label: input.groupLabel("account"), items: account })
  }
  return result
}
