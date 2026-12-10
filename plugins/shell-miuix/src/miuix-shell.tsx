import type {
  AppearanceSnapshot,
  DerivedComponentProps,
  HapticEffect,
  ObservableSource,
  PluginLocale,
  PluginPageContribution,
  PluginHostPreferenceSnapshot,
  PluginUIServiceSnapshot,
  RouteLocation,
  ShellOwnerProps,
} from "@orahako/sdk"
import { BackLayerProvider, HapticsProvider, Toaster, TooltipProvider } from "@orahako/ui-primitives"
import { useEffect, useMemo, useRef, useState } from "react"
import { MotionConfig } from "motion/react"
import type { CSSProperties } from "react"

import { BackgroundLayer } from "./components/background-layer"
import { DesktopSidebar } from "./components/desktop-sidebar"
import { MobileNav } from "./components/mobile-nav"
import { MiuixThemePickerView, type ThemePickerConfirmPayload } from "./components/theme-picker-view"
import { TopAppBar } from "./components/top-app-bar"
import { MIUIX_CHROME_CSS } from "./chrome-styles"
import type { ShellMobileTab, ShellSidebarGroup, ShellSidebarItem } from "./nav-helpers"
import { MIUIX_PLUGIN_ID } from "./register-themes"
import { buildMiuixScopedStyles, MiuixShellStyleContext } from "./shell-styles"
import { type MiuixShellState, type MiuixShellStoreActions } from "./store"
import type { ResolvedMiuixChrome } from "./types"

interface MiuixShellInject {
  hooks: {
    store: ObservableSource<MiuixShellState>
    location: ObservableSource<RouteLocation>
    ui: ObservableSource<PluginUIServiceSnapshot>
    navRevision: ObservableSource<number>
    backgroundUrl: ObservableSource<string | null>
    appearance: ObservableSource<AppearanceSnapshot>
    preference: ObservableSource<PluginHostPreferenceSnapshot>
  }
  actions: MiuixShellStoreActions
  resolveChrome: (location: RouteLocation, ui: PluginUIServiceSnapshot, locale: PluginLocale) => ResolvedMiuixChrome
  onRefresh: (page: PluginPageContribution | undefined) => Promise<void> | void
  onBack: () => void
  onToggleColorMode: () => void
  onOpenSettings: () => void
  onOpenAppearance?: () => void
  onConfirmHostTheme?: (payload: ThemePickerConfirmPayload) => void
  onSelectShell: (id?: string) => void
  performHaptic: (effect: HapticEffect) => void
  registerBackHandler: (handler: () => void, priority?: number) => () => void
  registerBackFallback: () => () => void
}

export type MiuixShellProps = DerivedComponentProps<
  ShellOwnerProps,
  typeof import("./dictionary").miuixShellDictionary,
  typeof import("./slots-declare").miuixShellChildren,
  undefined,
  MiuixShellInject
>

const NO_SUB_TABS: readonly ShellMobileTab[] = []

export function MiuixShell(props: MiuixShellProps) {
  const {
    children,
    t,
    locale,
    renderSlot,
    renderSlotChain,
    useStore,
    actions,
    useLocation,
    useUi,
    useNavRevision,
    useBackgroundUrl,
    useAppearance,
    usePreference,
    resolveChrome,
    onRefresh,
    onBack,
    onToggleColorMode,
    onOpenSettings,
    onOpenAppearance,
    onConfirmHostTheme,
    performHaptic,
    registerBackHandler,
  } = props

  const location = useLocation()
  const uiSnapshot = useUi()
  const navRevision = useNavRevision()
  const backgroundUrl = useBackgroundUrl()
  const appearance = useAppearance()
  const preference = usePreference()
  const state = useStore((value) => value)
  const chrome = useMemo(
    () => resolveChrome(location, uiSnapshot, locale),
    // Navigation and startup-page preferences invalidate resolved chrome.
    [resolveChrome, location, uiSnapshot, locale, navRevision, preference.startupPage],
  )
  const hideChrome = chrome.fullscreen && chrome.activePage?.root === true

  const [refreshing, setRefreshing] = useState(false)
  const refreshGuard = useRef(false)
  const refreshToken = useRef(0)
  const shellRootRef = useRef<HTMLDivElement | null>(null)
  const [mobileViewport, setMobileViewport] = useState(() => window.matchMedia("(max-width: 767px)").matches)
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)")
    const update = () => setMobileViewport(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.orahakoShell = "miuix"
    return () => {
      if (root.dataset.orahakoShell === "miuix") {
        delete root.dataset.orahakoShell
      }
    }
  }, [])

  const largeTitle = state.largeTitleEnabled && !chrome.fullscreen && !chrome.showBack && chrome.activePage?.mobileHeader !== "compact"

  useEffect(() => {
    const root = document.documentElement
    root.dataset.miuixLargeTitle = largeTitle ? "true" : "false"
    return () => {
      delete root.dataset.miuixLargeTitle
    }
  }, [largeTitle])


  useEffect(() => {
    window.scrollTo(0, 0)
  }, [chrome.routeKey])

  useEffect(() => {
    refreshToken.current += 1
    refreshGuard.current = false
    setRefreshing(false)
    return () => {
      refreshToken.current += 1
      refreshGuard.current = false
    }
  }, [chrome.routeKey])

  useEffect(() => props.registerBackFallback(), [props.registerBackFallback])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
      if (event.key.toLowerCase() !== "b") return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.tagName === "INPUT" || target.tagName === "TEXTAREA")
      ) {
        return
      }
      event.preventDefault()
      actions.setDesktopSidebarMode(state.desktopSidebarMode === "expanded" ? "rail" : "expanded")
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [actions, state.desktopSidebarMode])

  useEffect(() => {
    const root = shellRootRef.current
    if (!root) return
    if (!state.blurEnabled) {
      delete root.dataset.scrolling
      return
    }
    let timer: ReturnType<typeof setTimeout> | null = null
    const onScroll = () => {
      if (root.dataset.scrolling !== "true") {
        root.dataset.scrolling = "true"
      }
      if (timer !== null) clearTimeout(timer)
      timer = setTimeout(() => {
        timer = null
        delete root.dataset.scrolling
      }, 160)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (timer !== null) clearTimeout(timer)
      delete root.dataset.scrolling
    }
  }, [state.blurEnabled])

  const pullGesture = chrome.canRefresh && chrome.activePage?.pullRefresh?.gesture !== false


  const skipCardBackdropBlur = state.backgroundStyle === "blur-overlay" && Boolean(backgroundUrl)
  const { tokensCss, skinCss } = useMemo(
    () => buildMiuixScopedStyles(state, backgroundUrl, "shell"),
    [
      state.accentMode,
      state.presetAccentHex,
      state.customAccentHex,
      state.backgroundPalette,
      state.backgroundSeedIndex,
      state.backgroundStyle,
      backgroundUrl,
      state.radiusBasePx,
      state.cardStyle,
      state.cardOpacity,
      state.blurEnabled,
      state.surfaceTintMode,
      state.squircleEnabled,
      state.pressFeedback,
      state.sliderStyle,
    ],
  )

  const showRefresh = chrome.canRefresh
  const title = chrome.title
  const isMiuixSettingsPage =
    chrome.activePage?.pluginId === MIUIX_PLUGIN_ID && chrome.activePage?.id === "miuix-appearance"
  const isHostThemePage =
    chrome.activePage?.route === "theme" ||
    (chrome.activePage?.pluginId === "orahako.shell" && chrome.activePage?.id === "theme") ||
    location.route === "theme"
  const handleConfirmTheme = onConfirmHostTheme ?? ((payload: ThemePickerConfirmPayload) => {
    if (payload.customHex) {
      actions.setCustomAccentHex(payload.customHex)
      actions.setAccentMode("custom")
      return
    }
    if (payload.presetHex) {
      actions.setPresetAccentHex(payload.presetHex)
    }
    actions.setAccentMode("host")
  })

  const handleRefresh = async () => {
    if (!chrome.canRefresh || refreshGuard.current) return
    refreshGuard.current = true
    const token = ++refreshToken.current
    setRefreshing(true)
    try {
      await onRefresh(chrome.activePage)
    } catch {
      // Refresh errors are reported by the owning page, not the shell event handler.
    } finally {
      if (refreshToken.current === token) {
        refreshGuard.current = false
        setRefreshing(false)
      }
    }
  }

  const handleNavigateTab = (tab: ShellMobileTab) => {
    tab.onNavigate()
  }

  const handleNavigateSidebar = (item: ShellSidebarItem) => {
    item.onNavigate()
  }

  const rootStyle = {
    "--miuix-sidebar-width": `${state.sidebarWidth}px`,
  } as CSSProperties

  const shellBody = (
    <>
      <BackgroundLayer
        url={backgroundUrl}
        style={state.backgroundStyle}
        overlayOpacity={state.backgroundOverlayOpacity}
        blurAmount={state.backgroundBlurAmount}
        ambientGlow={state.ambientGlow}
      />
      {!hideChrome && <DesktopSidebar
        appName={t("shell.appName")}
        navLabel={t("shell.sidebarNav")}
        resizeLabel={t("shell.resizeSidebar")}
        mode={state.desktopSidebarMode}
        style={state.sidebarStyle}
        width={state.sidebarWidth}
        groups={chrome.groups}
        footer={renderSlot("shell.sidebar.footer")}
        onNavigate={handleNavigateSidebar}
        onResize={(width) => actions.setSidebarWidth(width)}
      />}
      {!hideChrome && <TopAppBar
        title={title}
        subTabs={chrome.tabsScope === "plugin" ? chrome.tabs : NO_SUB_TABS}
        onNavigateTab={handleNavigateTab}
        showBack={chrome.showBack}
        largeTitle={largeTitle}
        refreshing={refreshing}
        showRefresh={showRefresh}
        pullGesture={pullGesture}
        showThemeToggle={chrome.showThemeToggle && !chrome.fullscreen}
        isDark={appearance.isDark}
        headerActions={renderSlot("shell.header.actions")}
        headerBelow={renderSlot("shell.header.below")}
        activity={renderSlot("shell.activity")}
        sidebarExpanded={state.desktopSidebarMode === "expanded"}
        onToggleSidebar={() => actions.setDesktopSidebarMode(state.desktopSidebarMode === "expanded" ? "rail" : "expanded")}
        sidebarLabel={t(state.desktopSidebarMode === "expanded" ? "shell.closeMenu" : "shell.openMenu")}
        onBack={onBack}
        onRefresh={handleRefresh}
        onToggleTheme={onToggleColorMode}
        onNavigateSettings={onOpenSettings}
        onOpenAppearance={!isMiuixSettingsPage ? onOpenAppearance : undefined}
        backLabel={t("shell.back")}
        refreshLabel={t("shell.refresh")}
        themeLabel={t("shell.toggleTheme")}
        settingsLabel={t("shell.settings")}
        appearanceLabel={t("appearance.title")}
      />}
      <main
        className="miuix-main"
        data-shell-main
        data-pull-gesture={pullGesture ? "true" : "false"}
      >
        <div className="miuix-banners" data-shell-banners>{renderSlot("shell.banner")}</div>
        <div
          className="miuix-page-outlet"
          data-transition={state.cardStyle === "glass" && state.blurEnabled ? "none" : state.pageTransition}
          data-shell-page-outlet
          key={chrome.routeKey}
        >
          {isHostThemePage ? (
            <MiuixThemePickerView
              themes={uiSnapshot.themes}
              activeThemeId={preference.activeTheme}
              customAccentHex={state.customAccentHex}
              isDark={appearance.isDark}
              t={t}
              onConfirmTheme={handleConfirmTheme}
            />
          ) : (
            children
          )}
        </div>
      </main>
      {!chrome.fullscreen && <MobileNav
        navLabel={t("shell.primaryNav")}
        style={state.mobileNavStyle}
        labelMode={state.mobileNavLabelMode}
        tabs={chrome.tabs}
        onNavigate={handleNavigateTab}
      />}
      {renderSlot("shell.overlay")}
    </>
  )

  return (
    <div
      ref={shellRootRef}
      className="miuix-shell-root"
      data-sidebar={state.desktopSidebarMode}
      data-sidebar-style={state.sidebarStyle}
      data-fullscreen={chrome.fullscreen ? "true" : "false"}
      data-hide-chrome={hideChrome ? "true" : "false"}
      data-blur={state.blurEnabled ? "true" : "false"}
      data-card-style={state.cardStyle}
      data-card-blur={skipCardBackdropBlur ? "false" : "true"}
      data-slider-style={state.sliderStyle}
      data-press-feedback={state.pressFeedback}
      style={rootStyle}
    >
      <style data-miuix-tokens>{tokensCss}</style>
      <style data-miuix-skin>{skinCss}</style>
      <style data-miuix-shell-styles>{MIUIX_CHROME_CSS}</style>
      <MiuixShellStyleContext.Provider value={true}>
        <MotionConfig reducedMotion="user">
          <BackLayerProvider registerBackHandler={registerBackHandler}>
            <HapticsProvider perform={performHaptic}>
              <TooltipProvider delayDuration={200}>
                {renderSlotChain("shell.gate", shellBody)}
                <Toaster
                  position={mobileViewport ? "top-center" : "bottom-right"}
                  offset={mobileViewport ? "calc(var(--miuix-topbar-height, 52px) + 12px)" : 24}
                  mobileOffset={{ top: "calc(var(--miuix-topbar-height, 52px) + 12px)", right: 16, bottom: 16, left: 16 }}
                  theme={appearance.isDark ? "dark" : "light"}
                />
              </TooltipProvider>
            </HapticsProvider>
          </BackLayerProvider>
        </MotionConfig>
      </MiuixShellStyleContext.Provider>
    </div>
  )
}
