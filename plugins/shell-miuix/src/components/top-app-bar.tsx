import { ArrowLeft, Moon, Palette, PanelLeftClose, PanelLeftOpen, RefreshCw, Settings, Sun } from "lucide-react"
import { MIUIX_SPRINGS } from "@miuix/core"
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react"
import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"

import type { ShellMobileTab } from "../nav-helpers"

export interface TopAppBarProps {
  title: string
  subTabs: readonly ShellMobileTab[]
  onNavigateTab: (tab: ShellMobileTab) => void
  showBack: boolean
  largeTitle: boolean
  refreshing: boolean
  showRefresh: boolean
  pullGesture: boolean
  showThemeToggle: boolean
  isDark: boolean
  headerActions: ReactNode
  headerBelow: ReactNode
  activity: ReactNode
  sidebarExpanded: boolean
  onToggleSidebar: () => void
  sidebarLabel: string
  onBack: () => void
  onRefresh: () => void
  onToggleTheme: () => void
  onNavigateSettings: () => void
  onOpenAppearance?: () => void
  backLabel: string
  refreshLabel: string
  themeLabel: string
  settingsLabel: string
  appearanceLabel?: string
}

export function TopAppBar({
  title, subTabs, onNavigateTab, showBack, largeTitle, refreshing, showRefresh, pullGesture,
  showThemeToggle, isDark, headerActions, headerBelow, activity,
  sidebarExpanded, onToggleSidebar, sidebarLabel, onBack, onRefresh,
  onToggleTheme, onNavigateSettings, onOpenAppearance, backLabel, refreshLabel, themeLabel, settingsLabel, appearanceLabel,
}: TopAppBarProps) {
  const header = useRef<HTMLElement | null>(null)
  const { scrollY } = useScroll()
  const reducedMotion = useReducedMotion()
  const [desktop, setDesktop] = useState(() => window.matchMedia("(min-width: 768px)").matches)
  const [scrolled, setScrolled] = useState(false)
  const largeHeight = useTransform(scrollY, [0, 44], [44, 0])
  const largeOpacity = useTransform(scrollY, [0, 44 / 3], [1, 0])
  const largeY = useTransform(scrollY, [0, 44], [0, -44])
  const smallOpacity = useTransform(scrollY, [44 / 3, 44], [0, 1])
  const smallY = useTransform(scrollY, [44 / 3, 44], [6, 0])
  const springOpacity = useSpring(smallOpacity, MIUIX_SPRINGS.topBarShow)
  const springY = useSpring(smallY, MIUIX_SPRINGS.topBarShow)
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8))

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)")
    const update = () => setDesktop(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const element = header.current
    if (!element) return
    const root = document.documentElement
    const update = () => {
      // Keep the expanded content offset stable while the fixed title shrinks.
      const hiddenTitle = largeTitle && !desktop
        ? 44 - (element.querySelector<HTMLElement>(".miuix-topbar-large")?.getBoundingClientRect().height ?? 44)
        : 0
      root.style.setProperty("--miuix-topbar-height", `${Math.ceil(element.getBoundingClientRect().height + hiddenTitle)}px`)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    window.addEventListener("resize", update)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", update)
      root.style.removeProperty("--miuix-topbar-height")
    }
  }, [largeTitle, desktop])

  const collapsing = largeTitle && !desktop
  return (
    <header ref={header} className="miuix-topbar" data-shell-header
      data-variant={largeTitle ? "large" : "compact"}
      data-scrolled={scrolled ? "true" : "false"} data-led-by-back={showBack ? "true" : "false"}
      data-subtabs={subTabs.length > 0 ? "true" : "false"}>
      <div className="miuix-topbar-row">
        <button type="button" className="miuix-icon-button miuix-desktop-only"
          aria-label={sidebarLabel} aria-expanded={sidebarExpanded} onClick={onToggleSidebar}>
          {sidebarExpanded ? <PanelLeftClose size={22} /> : <PanelLeftOpen size={22} />}
        </button>
        {showBack ? <button type="button" className="miuix-icon-button" aria-label={backLabel} onClick={onBack}>
          <ArrowLeft size={22} strokeWidth={2} />
        </button> : null}
        <motion.div className="miuix-topbar-heading" style={{
          y: collapsing ? (reducedMotion ? smallY : springY) : 0,
        }}>
          <motion.span className="miuix-topbar-title" style={{
            opacity: collapsing ? (reducedMotion ? smallOpacity : springOpacity) : 1,
          }}>{title}</motion.span>
          <div className="miuix-topbar-activity">{activity}</div>
        </motion.div>
        {subTabs.length > 0 ? (
          <nav className="miuix-topbar-tabs" aria-label={title}>
            {subTabs.map((tab) => {
              const Icon = tab.icon
              const Badge = tab.badge
              return (
                <a key={tab.id} href={tab.href} className="miuix-topbar-tab"
                  data-active={tab.isActive ? "true" : "false"}
                  aria-current={tab.isActive ? "page" : undefined}
                  onClick={(event) => {
                    if (event.defaultPrevented || event.button !== 0
                      || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    onNavigateTab(tab)
                  }}>
                  <Icon />
                  <span>{tab.label}</span>
                  {Badge ? <span className="miuix-topbar-tab-badge"><Badge /></span> : null}
                </a>
              )
            })}
          </nav>
        ) : null}
        <div className="miuix-topbar-actions">
          {headerActions}
          {showRefresh ? <button type="button" className="miuix-icon-button"
            aria-label={refreshLabel} aria-busy={refreshing}
            data-spinning={refreshing ? "true" : "false"} data-pull-gesture={pullGesture ? "true" : "false"}
            onClick={onRefresh}><RefreshCw size={20} strokeWidth={2} /></button> : null}
          {showThemeToggle ? <button type="button" className="miuix-icon-button" aria-label={themeLabel} onClick={onToggleTheme}>
            {isDark ? <Sun size={21} strokeWidth={2} /> : <Moon size={21} strokeWidth={2} />}
          </button> : null}
          {onOpenAppearance && appearanceLabel ? <button type="button" className="miuix-icon-button" aria-label={appearanceLabel} onClick={onOpenAppearance}>
            <Palette size={20} strokeWidth={2} />
          </button> : null}
          <button type="button" className="miuix-icon-button miuix-desktop-only" aria-label={settingsLabel} onClick={onNavigateSettings}>
            <Settings size={20} strokeWidth={2} />
          </button>
        </div>
      </div>
      {largeTitle ? <motion.div className="miuix-topbar-large" aria-hidden="true" style={{ height: largeHeight }}>
        <motion.div className="miuix-topbar-large-title" style={{ opacity: largeOpacity, y: largeY }}>{title}</motion.div>
      </motion.div> : null}
      {headerBelow ? <div className="miuix-topbar-below">{headerBelow}</div> : null}
    </header>
  )
}
