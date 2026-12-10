import {
  definePlugin,
  validatePluginManifest,
  type AppearanceColorMode,
  type AppearanceSnapshot,
  type HapticEffect,
  type ObservableSource,
  type PluginLocale,
  type PluginHostPreferenceSnapshot,
  type PluginPageContribution,
  type PluginUIServiceSnapshot,
  type RouteLocation,
} from "@orahako/sdk"
import { extractPaletteFromImageSource, normalizeHexColor } from "@miuix/core"
import { SlidersHorizontal } from "lucide-react"

import manifestJson from "../manifest.json"
import { MiuixBackgroundMedia } from "./background-media"
import { AppearanceControls, MIUIX_SHELL_ID } from "./components/appearance-controls"
import type { ThemePickerConfirmPayload } from "./components/theme-picker-view"
import { miuixShellDictionary } from "./dictionary"
import { MiuixShell } from "./miuix-shell"
import { buildMobileBottomTabs, buildSidebarGroups, isPagePrimary, resolveActivePageForLocation, resolvePageTitle } from "./nav-helpers"
import { MiuixSettingsPage } from "./pages/miuix-settings-page"
import {
  formatMiuixThemeId,
  MIUIX_CUSTOM_THEME_ID,
  MIUIX_PLUGIN_ID,
  registerMiuixCustomTheme,
  registerMiuixThemes,
} from "./register-themes"
import { miuixShellChildren, declareMiuixShellSlots } from "./slots-declare"
import { miuixShellStore } from "./store"
import type { ResolvedMiuixChrome } from "./types"

const DEFAULT_APPEARANCE: AppearanceSnapshot = {
  colorMode: "system",
  resolvedColorMode: "light",
  isDark: false,
}

const STATIC_APPEARANCE: ObservableSource<AppearanceSnapshot> = {
  getSnapshot: () => DEFAULT_APPEARANCE,
  subscribe: () => () => {},
}

const EMPTY_PREFERENCE: PluginHostPreferenceSnapshot = {}
const STATIC_PREFERENCE: ObservableSource<PluginHostPreferenceSnapshot> = {
  getSnapshot: () => EMPTY_PREFERENCE,
  subscribe: () => () => {},
}

const GROUP_LABELS: Record<"zh" | "en", Record<string, string>> = {
  zh: {
    main: "主页",
    academic: "学业",
    platform: "平台",
    fees: "缴费",
    extras: "更多",
    plugins: "插件",
    account: "账户",
  },
  en: {
    main: "Home",
    academic: "Academic",
    platform: "Platform",
    fees: "Fees",
    extras: "Extras",
    plugins: "Plugins",
    account: "Account",
  },
}

function routeKey(location: RouteLocation): string {
  const params = Object.entries(location.params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("&")
  return `${location.route ?? ""}|${location.pluginId ?? ""}|${location.pageId ?? ""}|${params}`
}

export const miuixShellPlugin = definePlugin({
  manifest: validatePluginManifest(manifestJson),
  inject: ["ui", "slots", "router", "navigation", "i18n", "storage"],
  optionalInject: ["appearance", "haptics", "packageRuntime", "native", "settings"],
  apply(ctx) {
    const store = miuixShellStore.create(ctx.storage)
    const backgroundMedia = new MiuixBackgroundMedia({
      isNative: () => ctx.native?.isNative ?? false,
      nativeFs: ctx.storage.mediaFs,
    })
    const appearanceSource: ObservableSource<AppearanceSnapshot> = ctx.appearance?.state ?? STATIC_APPEARANCE
    const preferenceSource = ctx.packageRuntime?.preferenceState
    let disposed = false
    let paletteGeneration = 0
    let syncedToken: string | null | undefined
    let disposeCustomTheme: (() => void) | undefined
    let registeredCustomHex: string | null = null

    const syncCustomThemeRegistration = (enabled: boolean, hex: string) => {
      if (disposed || !enabled) {
        if (disposeCustomTheme) {
          disposeCustomTheme()
          disposeCustomTheme = undefined
          registeredCustomHex = null
        }
        return
      }
      const normalized = normalizeHexColor(hex) ?? "#3482ff"
      if (registeredCustomHex === normalized && disposeCustomTheme) return
      disposeCustomTheme?.()
      registeredCustomHex = normalized
      disposeCustomTheme = registerMiuixCustomTheme(ctx.ui, normalized)
    }

    const syncCustomThemeIfActive = () => {
      if (disposed || !store.hydrated.getSnapshot()) return
      const activeTheme = preferenceSource?.getSnapshot().activeTheme
      const isCustomActive = activeTheme === formatMiuixThemeId(MIUIX_CUSTOM_THEME_ID)
      syncCustomThemeRegistration(isCustomActive, store.source.getSnapshot().customAccentHex)
    }

    const resolveStartupPage = (): string =>
      preferenceSource?.getSnapshot().startupPage ??
      ctx.packageRuntime?.getStartupPage?.() ??
      ctx.packageRuntime?.defaultLanding?.() ??
      ""

    const resolveChrome = (
      location: RouteLocation,
      uiSnapshot: PluginUIServiceSnapshot,
      locale: PluginLocale,
    ): ResolvedMiuixChrome => {
      const activePage = resolveActivePageForLocation(location, uiSnapshot.pages, ctx.navigation, resolveStartupPage())
      const labels = locale.toLowerCase().startsWith("zh") ? GROUP_LABELS.zh : GROUP_LABELS.en
      const groups = buildSidebarGroups({
        navigation: uiSnapshot.navigation,
        pages: uiSnapshot.pages,
        activePage,
        params: location.params,
        locale,
        i18n: ctx.i18n,
        groupLabel: (group) => labels[group] ?? group,
        formatHref: (pluginId, pageId, params) => ctx.router.href({ pluginId, pageId, params }),
        navigate: (pluginId, pageId, params) => ctx.router.push({ pluginId, pageId, params }),
      })
      const { scope: tabsScope, tabs } = buildMobileBottomTabs({
        navigation: uiSnapshot.navigation,
        pages: uiSnapshot.pages,
        activePage,
        params: location.params,
        locale,
        i18n: ctx.i18n,
        formatHref: (pluginId, pageId, params) => ctx.router.href({ pluginId, pageId, params }),
        navigate: (pluginId, pageId, params) => ctx.router.replace({ pluginId, pageId, params }),
      })
      const pageTitle = resolvePageTitle(activePage, locale, ctx.i18n)
      const fallbackTitle = location.route === "settings" ? titleForLocale(locale, "shell.settings") : titleForLocale(locale, "shell.appName")
      return {
        activePage,
        title: pageTitle ?? fallbackTitle,
        showBack: activePage !== undefined && !activePage.root && !isPagePrimary(activePage, uiSnapshot.navigation),
        fullscreen: activePage?.fullscreen === true,
        routeKey: routeKey(location),
        groups,
        tabs,
        tabsScope,
        canRefresh: activePage?.pullRefresh !== undefined,
        showThemeToggle: ctx.appearance !== undefined,
        refresh: activePage?.pullRefresh ? () => activePage.pullRefresh?.onRefresh() : undefined,
      }
    }

    const saveBackground = async (file: File): Promise<boolean> => {
      const generation = ++paletteGeneration
      try {
        const token = await backgroundMedia.saveBlob(file)
        if (disposed || generation !== paletteGeneration) return false
        await backgroundMedia.syncToken(token, { force: true })
        if (disposed || generation !== paletteGeneration) return false
        syncedToken = token
        store.actions.setBackgroundPalette([])
        store.actions.setBackgroundImage(token)
        void syncPaletteFromToken(token)
        return true
      } catch {
        return false
      }
    }

    const removeBackground = async (): Promise<void> => {
      const generation = ++paletteGeneration
      await backgroundMedia.remove()
      if (disposed || generation !== paletteGeneration) return
      syncedToken = null
      store.actions.setBackgroundImage(null)
      store.actions.setBackgroundPalette([])
    }

    const syncPaletteFromToken = async (token: string | null) => {
      const generation = ++paletteGeneration
      try {
        await backgroundMedia.syncToken(token)
        if (!token || disposed || generation !== paletteGeneration || store.source.getSnapshot().backgroundImage !== token || store.source.getSnapshot().backgroundPalette.length > 0) return
        const url = backgroundMedia.urlSource.getSnapshot()
        if (!url) return
        const palette = await extractPaletteFromImageSource(url)
        if (!disposed && generation === paletteGeneration && backgroundMedia.urlSource.getSnapshot() === url && store.source.getSnapshot().backgroundImage === token) {
          store.actions.setBackgroundPalette(palette)
        }
      } catch {
        // An unavailable wallpaper palette must not corrupt saved preferences.
      }
    }

    const ensureInitialTheme = () => {
      if (disposed || !store.hydrated.getSnapshot()) return
      const preference = preferenceSource?.getSnapshot()
      if (preference?.activeShell !== MIUIX_SHELL_ID) return
      if (store.source.getSnapshot().hasAppliedInitialTheme) return
      store.actions.setHasAppliedInitialTheme(true)
      // The first activation of this shell adopts the HyperOS blue theme, unless a MIUIX preset is already active.
      if (preference.activeTheme?.startsWith(`${MIUIX_PLUGIN_ID}:`)) return
      ctx.packageRuntime?.setActiveTheme?.(formatMiuixThemeId("pengpai-blue"))
    }

    const bootstrap = () => {
      if (!store.hydrated.getSnapshot()) return
      ensureInitialTheme()
      syncCustomThemeIfActive()
      const token = store.source.getSnapshot().backgroundImage
      if (token === syncedToken) return
      syncedToken = token
      void syncPaletteFromToken(token)
    }
    const unsubscribeHydrated = store.hydrated.subscribe(bootstrap)
    const unsubscribeBackground = store.source.subscribe(bootstrap)
    const unsubscribePreference = preferenceSource?.subscribe(() => {
      ensureInitialTheme()
      syncCustomThemeIfActive()
    })
    bootstrap()

    const restoreDefaultShell = () => {
      const fallback = ctx.packageRuntime?.defaultShell?.()
      ctx.packageRuntime?.setActiveShell?.(fallback)
    }


    declareMiuixShellSlots(ctx.slots)
    const disposeThemes = registerMiuixThemes(ctx.ui)

    const activateShell = ctx.packageRuntime?.setActiveShell
      ? () => ctx.packageRuntime?.setActiveShell?.(MIUIX_SHELL_ID)
      : undefined

    const createSettingsPageInject = () => ({
      hooks: {
        store: store.source,
        backgroundUrl: backgroundMedia.urlSource,
        appearance: appearanceSource,
        preference: preferenceSource ?? STATIC_PREFERENCE,
        ui: ctx.ui.state,
      },
      actions: store.actions,
      saveBackground,
      removeBackground,
      setColorMode: ctx.appearance ? (mode: AppearanceColorMode) => ctx.appearance?.setColorMode(mode) : undefined,
      setActiveTheme: ctx.packageRuntime?.setActiveTheme
        ? (themeId?: string) => ctx.packageRuntime?.setActiveTheme?.(themeId)
        : undefined,
      activateShell,
    })

    ctx.ui.registerPage(
      {
        id: "miuix-appearance",
        route: "miuix-appearance",
        titleKey: "appearance.title",
        parent: "settings",
        requiresProvider: false,
        mobileHeader: "compact",
        dictionary: miuixShellDictionary,
        inject: createSettingsPageInject,
      },
      MiuixSettingsPage,
    )

    ctx.settings?.registerCategory(
      {
        id: "miuix-appearance",
        titleKey: "appearance.title",
        descriptionKey: "appearance.description",
        icon: SlidersHorizontal,
        order: 15,
        dictionary: miuixShellDictionary,
        inject: createSettingsPageInject,
      },
      MiuixSettingsPage,
    )

    ctx.ui.registerNavigation({
      id: "miuix-appearance",
      titleKey: "appearance.title",
      page: "miuix-appearance",
      icon: SlidersHorizontal,
      group: "extras",
      order: 90,
      primary: false,
      sidebar: true,
    })


    ctx.slots.inject("settings.appearance", () =>
      ctx.slots.register(
        {
          id: "miuix-appearance-controls",
          slot: "settings.appearance",
          order: 10,
          dictionary: miuixShellDictionary,
          inject: () => ({
            hooks: {
              preference: preferenceSource ?? STATIC_PREFERENCE,
            },
            navigate: (pageId: string) => ctx.router.push({ pluginId: MIUIX_PLUGIN_ID, pageId }),
            restoreShell: restoreDefaultShell,
            activateShell,
          }),
        },
        AppearanceControls,
      ),
    )

    const registerBackFallback = () => ctx.router.registerBackFallback(() => {
      const snapshot = ctx.ui.state.getSnapshot()
      const startupPage = resolveStartupPage()
      const active = resolveActivePageForLocation(ctx.router.current.getSnapshot(), snapshot.pages, ctx.navigation, startupPage)
      if (!active || active.root || isPagePrimary(active, snapshot.navigation)) return undefined
      if (active.parent) {
        const parent = snapshot.pages.find((page) => page.pluginId === active.pluginId && page.id === active.parent)
        if (parent) return { pluginId: parent.pluginId, pageId: parent.id }
        const destination = ctx.navigation.resolve(active.parent)
        if (destination) return { pluginId: destination.pluginId, pageId: destination.pageId }
      }
      const target = (startupPage ? ctx.navigation.resolve(startupPage) : undefined) ?? ctx.navigation.primary()
      return target && (target.pluginId !== active.pluginId || target.pageId !== active.id)
        ? { pluginId: target.pluginId, pageId: target.pageId }
        : undefined
    })

    const confirmHostTheme = (payload: ThemePickerConfirmPayload) => {
      if (payload.customHex) {
        store.actions.setCustomAccentHex(payload.customHex)
        store.actions.setAccentMode("host")
        syncCustomThemeRegistration(true, payload.customHex)
        ctx.packageRuntime?.setActiveTheme?.(formatMiuixThemeId(MIUIX_CUSTOM_THEME_ID))
        return
      }
      if (payload.presetHex) {
        store.actions.setPresetAccentHex(payload.presetHex)
      }
      store.actions.setAccentMode("host")
      ctx.packageRuntime?.setActiveTheme?.(payload.themeId)
    }

    ctx.ui.registerShell(
      {
        id: "miuix",
        name: "HyperOS (MIUIX)",
        supportsThemes: true,
        dictionary: miuixShellDictionary,
        children: miuixShellChildren,
        declareChildren: false,
        inject: () => ({
          hooks: {
            store: store.source,
            location: ctx.router.current,
            ui: ctx.ui.state,
            navRevision: ctx.navigation.state,
            preference: preferenceSource ?? STATIC_PREFERENCE,
            backgroundUrl: backgroundMedia.urlSource,
            appearance: appearanceSource,
          },
          actions: store.actions,
          resolveChrome,
          onRefresh: (page: PluginPageContribution | undefined) => page?.pullRefresh?.onRefresh(),
          onBack: () => ctx.router.back(),
          onToggleColorMode: () => ctx.appearance?.toggleDark(),
          onOpenSettings: () => ctx.router.push({ route: "settings" }),
          onOpenAppearance: () => ctx.router.push({ pluginId: MIUIX_PLUGIN_ID, pageId: "miuix-appearance" }),
          onConfirmHostTheme: confirmHostTheme,
          onSelectShell: (id?: string) => ctx.packageRuntime?.setActiveShell?.(id),
          performHaptic: (effect: HapticEffect) => ctx.haptics?.perform(effect),
          registerBackFallback,
          registerBackHandler: (handler: () => void, priority?: number) =>
            ctx.router.registerBackGuard(() => {
              handler()
              return false
            }, priority),
        }),
      },
      MiuixShell,
    )

    ctx.effect(() => () => {
      disposed = true
      disposeCustomTheme?.()
      disposeThemes()
      unsubscribePreference?.()
      unsubscribeHydrated()
      unsubscribeBackground()
      backgroundMedia.dispose()
      store.dispose()
    })
  },
})

export default miuixShellPlugin

function titleForLocale(locale: PluginLocale, key: "shell.settings" | "shell.appName"): string {
  const table = locale.toLowerCase().startsWith("zh") ? miuixShellDictionary.zh : miuixShellDictionary.en
  return key === "shell.settings" ? table.shell.settings : table.shell.appName
}
