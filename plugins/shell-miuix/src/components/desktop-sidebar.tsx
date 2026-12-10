import { useCallback, useEffect, useRef } from "react"

import type { ShellSidebarGroup, ShellSidebarItem } from "../nav-helpers"
import {
  MIUIX_SIDEBAR_MAX_WIDTH,
  MIUIX_SIDEBAR_MIN_WIDTH,
  type MiuixSidebarMode,
  type MiuixSidebarStyle,
} from "../store"

export interface DesktopSidebarProps {
  appName: string
  navLabel: string
  resizeLabel: string
  mode: MiuixSidebarMode
  style?: MiuixSidebarStyle
  width: number
  groups: readonly ShellSidebarGroup[]
  footer: React.ReactNode
  onNavigate: (item: ShellSidebarItem) => void
  onResize: (width: number) => void
}

export function DesktopSidebar({
  appName,
  navLabel,
  resizeLabel,
  mode,
  style = "floating",
  width,
  groups,
  footer,
  onNavigate,
  onResize,
}: DesktopSidebarProps) {
  const frame = useRef<number | null>(null)
  const pendingWidth = useRef(width)
  const stopDrag = useRef<(() => void) | null>(null)
  useEffect(() => () => stopDrag.current?.(), [])

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return
      }
      event.preventDefault()
      stopDrag.current?.()
      pendingWidth.current = width
      const startX = event.clientX
      const startWidth = width

      const flush = () => {
        frame.current = null
        onResize(pendingWidth.current)
      }

      const onMove = (moveEvent: PointerEvent) => {
        pendingWidth.current = Math.min(
          MIUIX_SIDEBAR_MAX_WIDTH,
          Math.max(MIUIX_SIDEBAR_MIN_WIDTH, Math.round(startWidth + moveEvent.clientX - startX)),
        )
        if (frame.current === null) {
          frame.current = window.requestAnimationFrame(flush)
        }
      }

      const cleanupDrag = () => {
        window.removeEventListener("pointermove", onMove)
        window.removeEventListener("pointerup", onUp)
        window.removeEventListener("pointercancel", onUp)
        if (frame.current !== null) {
          window.cancelAnimationFrame(frame.current)
          frame.current = null
        }
        stopDrag.current = null
      }
      const onUp = () => {
        cleanupDrag()
        onResize(pendingWidth.current)
      }
      stopDrag.current = cleanupDrag

      window.addEventListener("pointermove", onMove)
      window.addEventListener("pointerup", onUp)
      window.addEventListener("pointercancel", onUp)
    },
    [onResize, width],
  )

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, item: ShellSidebarItem) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return
      }
      event.preventDefault()
      onNavigate(item)
    },
    [onNavigate],
  )

  const mainGroups = groups.filter((group) => group.group !== "account")
  const accountItems = groups.filter((group) => group.group === "account").flatMap((group) => group.items)

  const renderItem = (item: ShellSidebarItem) => {
    const Icon = item.icon
    return (
      <a
        key={item.id}
        href={item.href}
        aria-label={item.title}
        className="miuix-sidebar-item"
        data-active={item.isActive ? "true" : "false"}
        aria-current={item.isActive ? "page" : undefined}
        title={item.title}
        onClick={(event) => handleClick(event, item)}
      >
        <Icon />
        <span>{item.title}</span>
      </a>
    )
  }

  return (
    <aside className="miuix-sidebar" data-mode={mode} data-sidebar-style={style} aria-label={navLabel}>
      <div className="miuix-sidebar-inner">
        <div className="miuix-sidebar-app">
          <span className="miuix-sidebar-app-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
              <path d="M12 3.5a8.5 8.5 0 0 1 7.36 4.25" />
              <path d="M19.36 16.25A8.5 8.5 0 0 1 7.75 19.36" opacity="0.82" />
              <path d="M4.64 16.25A8.5 8.5 0 0 1 8.5 4.24" opacity="0.62" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span>{appName}</span>
        </div>
        <div className="miuix-sidebar-content">
          {mainGroups.map((group) => (
            <div key={group.group} className="miuix-sidebar-group" data-group={group.group}>
              <div className="miuix-sidebar-label">{group.label}</div>
              {group.items.map(renderItem)}
            </div>
          ))}
          {accountItems.length > 0 ? (
            <div className="miuix-sidebar-group miuix-sidebar-account" data-group="account">
              <div className="miuix-sidebar-separator" aria-hidden="true" />
              {accountItems.map(renderItem)}
            </div>
          ) : null}
        </div>
        {footer ? <div className="miuix-sidebar-footer">{footer}</div> : null}
      </div>
      {mode === "expanded" ? (
        <div
          className="miuix-sidebar-resize"
          tabIndex={0}
          aria-label={resizeLabel}
          onKeyDown={(event) => {
            const next = event.key === "ArrowLeft" ? width - 8 : event.key === "ArrowRight" ? width + 8
              : event.key === "Home" ? MIUIX_SIDEBAR_MIN_WIDTH : event.key === "End" ? MIUIX_SIDEBAR_MAX_WIDTH : undefined
            if (next === undefined) return
            event.preventDefault()
            onResize(Math.min(MIUIX_SIDEBAR_MAX_WIDTH, Math.max(MIUIX_SIDEBAR_MIN_WIDTH, next)))
          }}
          role="separator"
          aria-orientation="vertical"
          aria-valuemin={MIUIX_SIDEBAR_MIN_WIDTH}
          aria-valuemax={MIUIX_SIDEBAR_MAX_WIDTH}
          aria-valuenow={width}
          onPointerDown={handlePointerDown}
        />
      ) : null}
    </aside>
  )
}
