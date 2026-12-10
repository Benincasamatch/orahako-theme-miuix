import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { render as renderIntoDom } from "@testing-library/react"
import {
  Alert,
  Button,
  Card,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  GroupedList,
  GroupedListItem,
  Input,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@orahako/ui-primitives"

import { buildMiuixPrimitivesSkinCss } from "../src"

function render(node: ReactNode): DocumentFragment {
  const template = document.createElement("template")
  template.innerHTML = renderToStaticMarkup(node)
  return template.content
}

/** Evaluate generated rules against the installed primitive DOM, not guessed slots. */
function skinStyle(
  element: Element,
  options: Parameters<typeof buildMiuixPrimitivesSkinCss>[0] = {},
  state: { active?: boolean; reducedMotion?: boolean; focusVisible?: boolean; hostCss?: string; pseudo?: "before" | "after" } = {}
) {
  const style = document.createElement("style")
  style.textContent = buildMiuixPrimitivesSkinCss({ scope: "theme", ...options }) + (state.hostCss ?? "")
  document.head.append(style)
  try {
    const declarations = new Map<string, string>()
    const priorities = new Map<string, string>()
    const visit = (rules: CSSRuleList) => {
      for (const rule of Array.from(rules)) {
        if (rule.type === 4) {
          const media = rule as CSSMediaRule
          if (state.reducedMotion && media.conditionText.includes("prefers-reduced-motion")) visit(media.cssRules)
          continue
        }
        if (rule.type !== 1) continue
        const cssRule = rule as CSSStyleRule
        let selector = cssRule.selectorText
        const suffix = state.pseudo ? `::${state.pseudo}` : null
        const parts = selector
          .split(",")
          .map((part) => part.trim())
          .filter((part) => (suffix ? part.endsWith(suffix) : !part.includes("::")))
          .map((part) => (suffix ? part.slice(0, -suffix.length) : part))
        if (parts.length === 0) continue
        selector = parts.join(",")
        if (state.active) selector = selector.replaceAll(":active", "")
        if (state.focusVisible) selector = selector.replaceAll(":focus-visible", "")
        if (!element.matches(selector)) continue
        // CSSOM enumerates shadow/outline longhands; retain their shorthand values too.
        const properties = Array.from({ length: cssRule.style.length }, (_, index) => cssRule.style.item(index))
        for (const property of [...properties, "box-shadow", "outline"]) {
          if (!cssRule.style.getPropertyValue(property)) continue
          const priority = cssRule.style.getPropertyPriority(property)
          if (priorities.get(property) === "important" && priority !== "important") continue
          declarations.set(property, cssRule.style.getPropertyValue(property))
          priorities.set(property, priority)
        }
      }
    }
    visit(style.sheet!.cssRules)
    return declarations
  } finally {
    style.remove()
  }
}

function slot(root: DocumentFragment, name: string): Element {
  const element = root.querySelector(`[data-slot="${name}"]`)
  if (!element) throw new Error(`Primitive did not render ${name}`)
  return element
}

describe("installed primitive skins", () => {
  it.each(["icon", "icon-xs", "icon-sm", "icon-lg"] as const)("does not widen %s buttons", (size) => {
    const button = slot(render(createElement(Button, { size }, "Icon")), "button")
    const styles = skinStyle(button)
    expect(styles.get("padding-left")).toBe("0px")
    expect(styles.get("padding-right")).toBe("0px")
    expect(styles.get("min-height")).toBe("0px")
  })

  it("skins titles inside CardHeader without inserting padding into grouped rows", () => {
    const card = render(createElement(Card, null, createElement(CardHeader, null, createElement(CardTitle, null, "Title"))))
    expect(skinStyle(slot(card, "card-title")).get("font-size")).toBe("var(--m-text-title-small-size)")
    const list = render(createElement(GroupedList, null, createElement(GroupedListItem, { title: "Row" })))
    expect(skinStyle(slot(list, "card")).get("border-top-left-radius")).toBe("16px")
    expect(skinStyle(slot(list, "card-content")).get("padding-top")).toBeUndefined()
  })

  it("removes host card elevation while retaining keyboard focus on interactive cards", () => {
    const card = slot(render(createElement(Card, { tabIndex: 0 }, "Open")), "card")
    const styles = skinStyle(card, {}, {
      focusVisible: true,
      hostCss: '[data-slot="card"] { --tw-ring-shadow: 0 0 0 1px red; --tw-inset-ring-shadow: inset 0 0 0 1px red; box-shadow: var(--tw-ring-shadow); }',
    })
    expect(styles.get("--tw-ring-shadow")).toBe("0 0 #0000")
    expect(styles.get("--tw-inset-ring-shadow")).toBe("0 0 #0000")
    expect(styles.get("box-shadow")).toBe("none")
    expect(styles.get("outline")).toBe("2px solid var(--m-color-focus-ring)")
  })

  it("keeps grouped row badges aligned with the host icon divider inset", () => {
    const list = render(createElement(GroupedList, { inset: "icon" }, createElement(GroupedListItem, { title: "Row", icon: "A" })))
    const icon = skinStyle(slot(list, "grouped-list-icon"))
    expect(icon.get("width")).toBe("28px")
    expect(icon.get("height")).toBe("28px")
  })

  it.each(["default", "sm"] as const)("keeps the %s switch in its track in both states and reduced motion", (size) => {
    for (const checked of [false, true]) {
      const control = render(createElement(Switch, { checked, size, haptics: false }))
      const track = skinStyle(slot(control, "switch"))
      for (const reducedMotion of [false, true]) {
        const thumb = skinStyle(slot(control, "switch-thumb"), {}, {
          active: true,
          reducedMotion,
          hostCss: '[data-slot="switch"][data-size="sm"] [data-slot="switch-thumb"][data-state="checked"] { translate: 16px 0; } [data-slot="switch"][data-size="default"] [data-slot="switch-thumb"][data-state="checked"] { translate: 20px 0; }',
        })
        const width = Number.parseFloat(track.get("width")!)
        const thumbSize = Number.parseFloat(track.get("--m-switch-thumb-size")!)
        const travel = Number.parseFloat(track.get("--m-switch-travel")!)
        expect(thumb.get("translate")).toBe("none")
        if (checked) expect(thumb.get("transform")).toBe("translateX(var(--m-switch-travel))")
        else expect(thumb.get("transform")).toMatch(/^translateX\(0(?:px)?\)$/)
        expect(3 + travel + thumbSize).toBe(width - 3)
        if (reducedMotion) expect(thumb.get("transition-property")).toBe("none")
      }
    }
  })

  it("does not collapse vertical sliders into a horizontal track", () => {
    const slider = render(createElement(Slider, { orientation: "vertical", defaultValue: [50], haptics: false }))
    const track = skinStyle(slot(slider, "slider-track"))
    expect(track.get("height")).toBe("100%")
    expect(track.get("width")).toBe("var(--m-slider-track-thickness)")
  })

  it.each(["horizontal", "vertical"] as const)("keeps the %s slider key point on the capsule inset", (orientation) => {
    const slider = render(createElement(Slider, { orientation, defaultValue: [50], haptics: false }))
    const thumb = skinStyle(slot(slider, "slider-thumb"))
    const track = skinStyle(slot(slider, "slider-track"))
    // Radix insets the thumb center by half the thumb box, so a box as thick as the
    // track makes the key point travel exactly the capsule's half-thickness inset.
    expect(thumb.get("width")).toBe("var(--m-slider-track-thickness)")
    expect(thumb.get("height")).toBe("var(--m-slider-track-thickness)")
    expect(thumb.get("border-top-left-radius")).toBe("9999px")
    // The key point paints only the white dot on top of the capsule.
    expect(thumb.get("background-color")).toBe("transparent")
    expect(track.get(orientation === "horizontal" ? "height" : "width")).toBe("var(--m-slider-track-thickness)")
    // The track carries no border, so the capsule fills exactly one track thickness.
    expect(track.get("border-top-width")).toBe("0px")
    expect(track.get("box-shadow")).toContain("inset 0 0 0 1px")
    const dot = skinStyle(slot(slider, "slider-thumb"), {}, { pseudo: "before" })
    expect(dot.get("width")).toBe("12px")
    expect(dot.get("height")).toBe("12px")
    expect(dot.get("background-color")).toBe("var(--m-color-slider-key-point-foreground)")
    const focused = skinStyle(slot(slider, "slider-thumb"), {}, { focusVisible: true })
    expect(focused.get("outline")).toBe("2px solid var(--m-color-primary)")
    const reduced = skinStyle(slot(slider, "slider-thumb"), {}, { active: true, reducedMotion: true })
    expect(reduced.get("transform")).toBe("none")
    expect(reduced.get("transition-property")).toBe("none")
  })

  it.each(["horizontal", "vertical"] as const)("draws the %s capsule as one pill sized from the published ratio", (orientation) => {
    const slider = render(createElement(Slider, { orientation, defaultValue: [50], haptics: false }))
    const range = skinStyle(slot(slider, "slider-range"))
    // Radix's own range end drifts past the key point above 50%, so it never paints.
    expect(range.get("background-color")).toBe("transparent")
    const capsule = skinStyle(slot(slider, "slider-range"), {}, { pseudo: "before" })
    expect(capsule.get("background-color")).toBe("var(--m-slider-fill)")
    expect(capsule.get("border-top-left-radius")).toBe("9999px")
    expect(capsule.get("border-bottom-right-radius")).toBe("9999px")
    const horizontal = orientation === "horizontal"
    expect(capsule.get(horizontal ? "width" : "height")).toBe(
      "calc(100% + var(--m-slider-track-thickness) * (1 - var(--slider-ratio-to, 1)))"
    )
    // The other axis is stretched by the capsule's own inset.
    if (horizontal) {
      expect(capsule.get("top")).toBe("0px")
      expect(capsule.get("bottom")).toBe("0px")
    } else {
      expect(capsule.get("width")).toBe("100%")
      expect(capsule.get("bottom")).toBe("0px")
    }
    expect(skinStyle(slot(slider, "slider")).get("--m-slider-fill")).toBe("var(--m-color-primary)")
  })

  it("fills text fields with a readable surface instead of the card utility", () => {
    const input = render(createElement(Input, { value: "45", readOnly: true }))
    const styles = skinStyle(slot(input, "input"))
    expect(styles.get("background-color")).toBe("var(--m-color-surface-container-highest)")
    expect(styles.get("border-top-color")).toBe("transparent")
  })

  it.each(["horizontal", "vertical"] as const)("fills the track for installed %s sliders without host direction aliases", (orientation) => {
    for (const values of [[0], [50], [100], [25, 75]]) {
      for (const disabled of [false, true]) {
        const slider = render(createElement(Slider, { orientation, value: values, min: 0, max: 100, disabled, haptics: false }))
        const root = slot(slider, "slider")
        const range = slot(slider, "slider-range")
        const axis = orientation === "horizontal" ? "height" : "width"
        expect(skinStyle(range).get(axis)).toBe("100%")
        expect(skinStyle(slot(slider, "slider-track")).get(axis)).toBe("var(--m-slider-track-thickness)")
        expect(skinStyle(root).get("--m-slider-track-thickness")).toBe("26px")
        if (orientation === "vertical") {
          const styles = skinStyle(root)
          expect(styles.get("height")).toBe("100%")
          expect(styles.get("min-height")).toBe("160px")
          expect(styles.get("flex-direction")).toBe("column")
        }
      }
    }
  })

  it.each(["shell", "theme"] as const)("preserves consumer fullscreen and tab layouts in %s scope regardless of stylesheet order", (scope) => {
    const previousShell = document.documentElement.getAttribute("data-orahako-shell")
    document.documentElement.setAttribute("data-orahako-shell", "miuix")
    const overrides = `.consumer-fullscreen[data-slot="dialog-content"] { padding: 16px; border-radius: 0; height: 100dvh; }
      .consumer-tabs { height: auto; }
      .consumer-tabs [data-slot="tabs-trigger"] { padding: 8px 2px; }`
    try {
      for (const consumerFirst of [true, false]) {
        const css = document.createElement("style")
        const skin = buildMiuixPrimitivesSkinCss({ scope })
        css.textContent = consumerFirst ? overrides + skin : skin + overrides
        document.head.append(css)
        const view = renderIntoDom(createElement("div", null,
          createElement(Tabs, { defaultValue: "one", haptics: false },
            createElement(TabsList, { className: "consumer-tabs" },
              createElement(TabsTrigger, { value: "one" }, "Lyrics"))),
          createElement(Dialog, { open: true },
            createElement(DialogContent, { className: "consumer-fullscreen", "aria-describedby": undefined },
              createElement(DialogTitle, null, "Player")))))
        try {
          const dialog = document.querySelector(".consumer-fullscreen")!
          expect(getComputedStyle(dialog).padding).toBe("16px")
          expect(Number.parseFloat(getComputedStyle(dialog).borderRadius)).toBe(0)
          expect(Number.parseFloat(getComputedStyle(dialog).height)).toBe(window.innerHeight)
          const tabs = view.container.querySelector(".consumer-tabs")!
          expect(getComputedStyle(tabs).height).toBe("auto")
          expect(getComputedStyle(tabs.querySelector('[data-slot="tabs-trigger"]')!).padding).toBe("8px 2px")
        } finally {
          view.unmount()
          css.remove()
        }
      }
    } finally {
      if (previousShell === null) document.documentElement.removeAttribute("data-orahako-shell")
      else document.documentElement.setAttribute("data-orahako-shell", previousShell)
    }
  })

  it("preserves line tabs and makes vertical segmented lists height-adaptive", () => {
    const line = render(createElement(Tabs, { defaultValue: "one", haptics: false }, createElement(TabsList, { variant: "line" }, createElement(TabsTrigger, { value: "one" }, "One"))))
    expect(skinStyle(slot(line, "tabs-trigger")).get("background-color")).toBeUndefined()
    expect(skinStyle(slot(line, "tabs-list")).get("height")).toBeUndefined()
    const vertical = render(createElement(Tabs, { defaultValue: "one", orientation: "vertical", haptics: false }, createElement(TabsList, null, createElement(TabsTrigger, { value: "one" }, "One"))))
    expect(skinStyle(slot(vertical, "tabs-list")).get("height")).toBe("auto")
  })

  it("preserves destructive alerts and supplies readable checked checkbox text", () => {
    const alert = render(createElement(Alert, { variant: "destructive" }, "Error"))
    expect(skinStyle(slot(alert, "alert")).get("background-color")).toBeUndefined()
    const checkbox = render(createElement(Checkbox, { checked: "indeterminate" }))
    expect(skinStyle(slot(checkbox, "checkbox")).get("color")).toBe("var(--m-color-on-primary)")
  })

  it("disables press transforms without changing switch position", () => {
    const button = slot(render(createElement(Button, null, "Press")), "button")
    expect(skinStyle(button, { pressFeedback: "none" }, { active: true }).get("transform")).toBe("none")
    expect(skinStyle(button, { pressFeedback: "sink" }, { active: true }).get("transform")).toBe("scale(0.96)")
    const checked = render(createElement(Switch, { checked: true, haptics: false }))
    expect(skinStyle(slot(checked, "switch-thumb"), { pressFeedback: "none" }, { active: true }).get("transform")).toBe("translateX(var(--m-switch-travel))")
  })

  it("overrides theme squircle shape when shell disables squircle", () => {
    const shellCss = buildMiuixPrimitivesSkinCss({ scope: "shell", squircleEnabled: false })
    expect(shellCss).toContain("corner-shape: round;")
    expect(shellCss).not.toContain("corner-shape: superellipse(1.6);")
    const settingsCss = buildMiuixPrimitivesSkinCss({ scope: "settings", squircleEnabled: false })
    expect(settingsCss).toContain(":where([data-miuix-settings-root])")
    expect(settingsCss).toContain("[data-miuix-settings-root], [data-miuix-settings-root] *")
    expect(settingsCss).not.toContain(":root")
    expect(settingsCss).toContain("corner-shape: round;")
    const themeCss = buildMiuixPrimitivesSkinCss({ scope: "theme", squircleEnabled: false })
    expect(themeCss).not.toContain("corner-shape:")
  })

  it("scopes settings skin rules strictly to [data-miuix-settings-root]", () => {
    const css = buildMiuixPrimitivesSkinCss({ scope: "settings" })
    const outside = renderIntoDom(createElement(Button, null, "Outside"))
    const inside = renderIntoDom(
      createElement("section", { "data-miuix-settings-root": "" }, createElement(Button, null, "Inside")),
    )
    const style = document.createElement("style")
    style.textContent = css
    document.head.append(style)
    try {
      const outsideBtn = outside.container.querySelector('[data-slot="button"]')!
      const insideBtn = inside.container.querySelector('[data-slot="button"]')!
      expect(getComputedStyle(outsideBtn).minHeight).not.toBe("40px")
      expect(getComputedStyle(insideBtn).minHeight).toBe("40px")
    } finally {
      style.remove()
      outside.unmount()
      inside.unmount()
    }
  })

  it("applies primary gradient, frosted dialog glass, and disables animations under reduced motion", () => {
    const button = slot(render(createElement(Button, null, "Primary")), "button")
    expect(skinStyle(button).get("background-image")).toBe("var(--m-primary-gradient)")

    const blurredCss = buildMiuixPrimitivesSkinCss({ scope: "theme", blurEnabled: true })
    expect(blurredCss).toContain("backdrop-filter: blur(14px) saturate(1.4)")
    expect(blurredCss).toContain("@keyframes miuix-dialog-in")
    expect(blurredCss).toContain("@keyframes miuix-pop-in")
    expect(blurredCss).toContain("@keyframes miuix-panel-in")
    expect(blurredCss).toContain("@keyframes miuix-pill-in")

    const solidCss = buildMiuixPrimitivesSkinCss({ scope: "theme", blurEnabled: false })
    expect(solidCss).not.toContain("backdrop-filter: blur(14px)")
  })

  it("renders slim line sliders for Jukebox playback bars and global line mode while preserving capsule default", () => {
    const jukeboxBar = render(
      createElement("div", { className: "yuzu-player-bar" },
        createElement(Slider, { defaultValue: [40], "aria-label": "Playback position", haptics: false }),
      ),
    )
    const jukeboxTrack = skinStyle(slot(jukeboxBar, "slider-track"))
    const jukeboxRange = skinStyle(slot(jukeboxBar, "slider-range"))
    const jukeboxRangeBefore = skinStyle(slot(jukeboxBar, "slider-range"), {}, { pseudo: "before" })
    const jukeboxThumbDot = skinStyle(slot(jukeboxBar, "slider-thumb"), {}, { pseudo: "before" })
    expect(jukeboxTrack.get("height")).toBe("var(--m-slider-line-thickness)")
    expect(jukeboxTrack.get("background-color")).toBe("var(--m-color-surface-container-highest)")
    expect(jukeboxRange.get("background-color")).toBe("var(--m-slider-fill)")
    expect(jukeboxRangeBefore.get("display")).toBe("none")
    expect(jukeboxThumbDot.get("background-color")).toBe("rgb(255, 255, 255)")
    expect(jukeboxThumbDot.get("box-shadow")).toContain("inset 0 0 0 2px var(--m-slider-fill)")

    const disabledBar = render(
      createElement("div", { className: "yuzu-player-bar" },
        createElement(Slider, { defaultValue: [40], disabled: true, "aria-label": "Playback position", haptics: false }),
      ),
    )
    expect(skinStyle(slot(disabledBar, "slider-thumb")).get("display")).toBe("none")
    expect(skinStyle(slot(disabledBar, "slider-range")).get("background-color")).toBe(
      "color-mix(in srgb, var(--m-color-primary) 55%, var(--m-color-surface-container-highest))",
    )

    const regular = render(createElement(Slider, { defaultValue: [40], "aria-label": "Brightness", haptics: false }))
    expect(skinStyle(slot(regular, "slider-track")).get("height")).toBe("var(--m-slider-track-thickness)")
    expect(skinStyle(slot(regular, "slider-track"), { sliderStyle: "line" }).get("height")).toBe("var(--m-slider-line-thickness)")
  })
})
