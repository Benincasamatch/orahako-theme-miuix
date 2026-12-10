import { useCallback, useEffect, useId, useRef } from "react"
import { MIUIX_SPRINGS } from "@miuix/core"
import { LayoutGroup, motion, useReducedMotion } from "motion/react"

import type { ShellMobileTab } from "../nav-helpers"
import type { MiuixMobileNavStyle, MiuixNavLabelMode } from "../store"

export interface MobileNavProps {
  navLabel: string
  style: MiuixMobileNavStyle
  labelMode: MiuixNavLabelMode
  tabs: readonly ShellMobileTab[]
  onNavigate: (tab: ShellMobileTab) => void
}

export function MobileNav({ navLabel, style, labelMode, tabs, onNavigate }: MobileNavProps) {
  const nav = useRef<HTMLElement | null>(null)
  const layoutGroup = useId()
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const element = nav.current
    if (!element) return
    const root = document.documentElement
    const update = () => {
      const height = element.getBoundingClientRect().height
      const bottom = Number.parseFloat(getComputedStyle(element).bottom) || 0
      const occupied = height === 0 ? "0px" : `${Math.ceil(height + bottom)}px`
      if (root.style.getPropertyValue("--mobile-bottom-nav-height") !== occupied) {
        root.style.setProperty("--mobile-bottom-nav-height", occupied)
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    const safeAreaObserver = new MutationObserver(update)
    safeAreaObserver.observe(root, { attributes: true, attributeFilter: ["style", "class"] })
    window.addEventListener("resize", update)
    return () => {
      observer.disconnect()
      safeAreaObserver.disconnect()
      window.removeEventListener("resize", update)
      root.style.removeProperty("--mobile-bottom-nav-height")
    }
  }, [tabs.length, style, labelMode])

  useEffect(() => {
    if (tabs.length === 0) return
    const root = document.documentElement
    root.dataset.miuixNav = "1"
    return () => {
      delete root.dataset.miuixNav
    }
  }, [tabs.length])

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, tab: ShellMobileTab) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return
      }
      event.preventDefault()
      onNavigate(tab)
    },
    [onNavigate],
  )

  if (tabs.length === 0) {
    return null
  }

  return (
    <LayoutGroup id={layoutGroup}>
    {style === "floating" ? <div className="miuix-mobile-nav-scrim" aria-hidden="true" /> : null}
    <nav ref={nav} className="miuix-mobile-nav" data-style={style} data-labels={labelMode} aria-label={navLabel}>
      <div className="miuix-mobile-nav-inner">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const Badge = tab.badge
          return (
            <a
              key={tab.id}
              href={tab.href}
              className="miuix-mobile-tab"
              data-active={tab.isActive ? "true" : "false"}
              aria-current={tab.isActive ? "page" : undefined}
              aria-label={tab.label}
              onClick={(event) => handleClick(event, tab)}
            >
              {tab.isActive ? <motion.span
                className="miuix-mobile-tab-indicator"
                layoutId="miuix-nav-capsule"
                initial={false}
                transition={reducedMotion ? { duration: 0 } : MIUIX_SPRINGS.navCapsule}
              /> : null}
              <span className="miuix-mobile-tab-icon">
                <Icon />
              </span>
              <span className="miuix-mobile-tab-label">{tab.label}</span>
              {Badge ? (
                <span className="miuix-mobile-tab-badge">
                  <Badge />
                </span>
              ) : null}
            </a>
          )
        })}
      </div>
    </nav>
    </LayoutGroup>
  )
}
