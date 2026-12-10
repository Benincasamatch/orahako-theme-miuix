import { act, cleanup, fireEvent, render, waitFor, within } from "@testing-library/react"
import { useSyncExternalStore } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  createObservableSource,
  type AppearanceColorMode,
  type AppearanceSnapshot,
  type PluginHostPreferenceSnapshot,
  type PluginStorageService,
  type PluginUIServiceSnapshot,
} from "@orahako/sdk"

import { MiuixBackgroundMedia } from "../src/background-media"
import { AppearanceControls, type AppearanceControlsProps } from "../src/components/appearance-controls"
import { MiuixSettingsPage, type MiuixSettingsPageProps } from "../src/pages/miuix-settings-page"
import { MiuixShellStyleContext } from "../src/shell-styles"
import { MIUIX_INITIAL_STATE, miuixShellStore, type MiuixShellState } from "../src/store"

const disposables: { dispose(): void }[] = []
beforeEach(() => {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", ResizeObserverStub)
})
afterEach(() => {
  cleanup()
  for (const disposable of disposables.splice(0)) disposable.dispose()
  vi.unstubAllGlobals()
})

function settings() {
  const instance = miuixShellStore.create()
  disposables.push(instance)
  const useStore = <T,>(selector: (state: MiuixShellState) => T) =>
    useSyncExternalStore(instance.source.subscribe, () => selector(instance.source.getSnapshot()))
  return { instance, useStore, actions: instance.actions, t: (key: string) => key }
}

function backgroundSettings() {
  const base = settings()
  const url = createObservableSource<string | null>(null)
  return {
    ...base,
    props: {
      ...base,
      useBackgroundUrl: () => useSyncExternalStore(url.subscribe, url.getSnapshot),
      useAppearance: () => ({ colorMode: "system", resolvedColorMode: "light", isDark: false }),
      saveBackground: vi.fn(async () => true),
      removeBackground: vi.fn(async () => {}),
    } as unknown as MiuixSettingsPageProps,
  }
}

function stubViewport(mobile: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === "(max-width: 767px)" ? mobile : query === "(min-width: 768px)" ? !mobile : false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  }))
}

  it("adjusts theme and navigation on the same page and resets both without deleting wallpaper", () => {
    stubViewport(true)
    const { instance, props } = backgroundSettings()
    const setActiveTheme = vi.fn<(themeId?: string) => void>()
    instance.actions.setBackgroundImage("miuix-background.jpg")
    const view = render(<MiuixSettingsPage {...props} setActiveTheme={setActiveTheme} />)
    expect(view.getByRole("heading", { level: 1 }).textContent).toBe("appearance.title")
    fireEvent.click(view.getByRole("button", { name: "background.accentPreset" }))
    for (const [id, name, hex] of [
      ["xiaomi-orange", "小米橙", "#ff6900"],
      ["turquoise", "松石青", "#00a88f"],
      ["nebula-violet", "星云紫", "#7c5cff"],
      ["pengpai-blue", "澎湃蓝", "#3482ff"],
    ] as const) {
      const preset = view.getByRole("button", { name })
      fireEvent.click(preset)
      expect(instance.source.getSnapshot().presetAccentHex).toBe(hex)
      expect(setActiveTheme).toHaveBeenLastCalledWith(`community.shell.miuix:${id}`)
      expect(preset.getAttribute("aria-pressed")).toBe("true")
    }
    fireEvent.click(view.getByRole("radio", { name: "appearance.mobileNavClassic" }))
    fireEvent.click(view.getByRole("button", { name: "background.cardGlass" }))
    fireEvent.click(view.getByRole("button", { name: "common.reset" }))
    expect(instance.source.getSnapshot()).toMatchObject({
      accentMode: "host", presetAccentHex: "#3482ff", mobileNavStyle: "floating", cardStyle: "solid", backgroundImage: "miuix-background.jpg",
    })
    expect(view.getByRole("button", { name: "background.remove" })).toBeTruthy()
  })

  it("displays and switches the host theme while in host accent mode", () => {
    const { instance, props } = backgroundSettings()
    const preference = createObservableSource<PluginHostPreferenceSnapshot>({ activeTheme: "third.party:rose" })
    const ui = createObservableSource<PluginUIServiceSnapshot>({
      pages: [],
      navigation: [],
      shells: [],
      themes: [
        { pluginId: "third.party", id: "rose", name: "Rose Pine", css: "" },
        { pluginId: "community.shell.miuix", id: "xiaomi-orange", name: "MIUIX · 小米橙", css: "" },
      ],
    })
    const usePreference = <R = PluginHostPreferenceSnapshot>(selector?: (v: PluginHostPreferenceSnapshot) => R): R => {
      const value = useSyncExternalStore(preference.subscribe, preference.getSnapshot)
      return selector ? selector(value) : value as R
    }
    const useUi = <R = PluginUIServiceSnapshot>(selector?: (v: PluginUIServiceSnapshot) => R): R => {
      const value = useSyncExternalStore(ui.subscribe, ui.getSnapshot)
      return selector ? selector(value) : value as R
    }
    const setActiveTheme = vi.fn((themeId?: string) => preference.set({ activeTheme: themeId }))
    const view = render(<MiuixSettingsPage {...props} usePreference={usePreference} useUi={useUi} setActiveTheme={setActiveTheme} />)
    expect(view.getByText("background.accentHostCurrent")).toBeTruthy()
    fireEvent.click(view.getByRole("button", { name: "小米橙" }))
    expect(setActiveTheme).toHaveBeenLastCalledWith("community.shell.miuix:xiaomi-orange")
    expect(instance.source.getSnapshot().presetAccentHex).toBe("#ff6900")
    expect(view.getByRole("button", { name: "小米橙" }).getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(view.getByRole("button", { name: "background.accentHostReset" }))
    expect(setActiveTheme).toHaveBeenLastCalledWith(undefined)
    expect(view.getByText("background.accentHostDefault")).toBeTruthy()
  })

  it("renders a live card material preview that reflects solid, translucent, glass, and blur toggles", () => {
    const { instance, props } = backgroundSettings()
    const view = render(<MiuixSettingsPage {...props} />)
    const demo = () => view.getByTestId("miuix-material-demo")
    const card = () => view.getByTestId("miuix-material-demo-card")

    expect(demo().getAttribute("data-card-style")).toBe("solid")
    expect(card().style.backdropFilter).toBe("none")
    expect(view.getByText("background.cardDemoSubtitleSolid")).toBeTruthy()

    fireEvent.click(view.getByRole("button", { name: "background.cardTranslucent" }))
    expect(demo().getAttribute("data-card-style")).toBe("translucent")
    expect(card().style.backdropFilter).toBe("none")
    expect(card().style.backgroundColor).toContain("88%")
    expect(view.getByText("background.cardDemoSubtitleTranslucent")).toBeTruthy()

    fireEvent.click(view.getByRole("button", { name: "background.cardGlass" }))
    expect(demo().getAttribute("data-card-style")).toBe("glass")
    expect(card().style.backdropFilter).toContain("blur(18px)")
    expect(view.getByText("background.cardDemoSubtitleGlass")).toBeTruthy()

    act(() => instance.actions.setBlurEnabled(false))
    expect(card().style.backdropFilter).toBe("none")
    expect(view.getByText("background.cardBlurDisabledHint")).toBeTruthy()
  })

  it("keeps color mode synchronized with the host instead of persisting a second independent mode", () => {
    const { props } = backgroundSettings()
    const source = createObservableSource<AppearanceSnapshot>({ colorMode: "system", resolvedColorMode: "light", isDark: false })
    const useAppearance = <R = AppearanceSnapshot,>(selector?: (value: AppearanceSnapshot) => R): R => {
      const value = useSyncExternalStore(source.subscribe, source.getSnapshot)
      return selector ? selector(value) : value as R
    }
    const setColorMode = vi.fn((mode: AppearanceColorMode) => source.set({ colorMode: mode, resolvedColorMode: mode === "dark" ? "dark" : "light", isDark: mode === "dark" }))
    const view = render(<MiuixSettingsPage {...props} useAppearance={useAppearance} setColorMode={setColorMode} />)
    for (const [label, mode] of [["appearance.colorModeDark", "dark"], ["appearance.colorModeLight", "light"], ["appearance.colorModeSystem", "system"]] as const) {
      const button = view.getByRole("button", { name: label })
      fireEvent.click(button)
      expect(setColorMode).toHaveBeenLastCalledWith(mode)
      expect(button.getAttribute("aria-pressed")).toBe("true")
    }
    act(() => source.set({ colorMode: "dark", resolvedColorMode: "dark", isDark: true }))
    expect(view.getByRole("button", { name: "appearance.colorModeDark" }).getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(view.getByRole("button", { name: "common.reset" }))
    expect(setColorMode).toHaveBeenLastCalledWith("system")
    expect(view.getByRole("button", { name: "appearance.colorModeSystem" }).getAttribute("aria-pressed")).toBe("true")
  })

describe("MIUIX settings", () => {
  it("ignores nonfinite limit inputs, rounds palette indices, and preserves wallpaper on reset", () => {
    const { instance } = settings()
    const { actions } = instance
    actions.setSidebarWidth(Number.NaN)
    actions.setBackgroundOverlayOpacity(Number.POSITIVE_INFINITY)
    actions.setBackgroundBlurAmount(Number.NaN)
    actions.setCardOpacity(Number.NEGATIVE_INFINITY)
    actions.setBackgroundSeedIndex(Number.NaN)
    expect(instance.source.getSnapshot()).toEqual(MIUIX_INITIAL_STATE)
    actions.setBackgroundImage("miuix-background.jpg")
    actions.setBackgroundPalette([{ h: 90, c: 0.1 }, { h: 210, c: 0.15 }])
    actions.setBackgroundSeedIndex(0.8)
    actions.setBackgroundBlurAmount(0)
    actions.setMobileNavStyle("classic")
    expect(instance.source.getSnapshot().backgroundSeedIndex).toBe(1)
    expect(instance.source.getSnapshot().backgroundBlurAmount).toBe(0)
    actions.resetToDefaults()
    expect(instance.source.getSnapshot()).toEqual({
      ...MIUIX_INITIAL_STATE,
      backgroundImage: "miuix-background.jpg",
      backgroundPalette: [{ h: 90, c: 0.1 }, { h: 210, c: 0.15 }],
      backgroundSeedIndex: 1,
    })
    actions.setBackgroundImage(null)
    expect(instance.source.getSnapshot().backgroundPalette).toEqual([])
    expect(instance.source.getSnapshot().backgroundSeedIndex).toBe(0)
  })

  it("migrates legacy persisted limits, invalid colors and malformed palettes before use", async () => {
    const storage = {
      local: {
        getItem: async () => JSON.stringify({ version: 1, state: {
          sidebarWidth: 900,
          mobileNavStyle: "unknown",
          blurEnabled: "false",
          backgroundBlurAmount: null,
          customAccentHex: "not a color",
          presetAccentHex: "#ABC",
          backgroundPalette: [null, { h: 30, c: 0.1 }, { h: null, c: 0.2 }],
          backgroundSeedIndex: 900,
        } }),
        setItem: vi.fn(async () => {}),
      },
    } as unknown as PluginStorageService
    const instance = miuixShellStore.create(storage)
    disposables.push(instance)
    await waitFor(() => expect(instance.hydrated.getSnapshot()).toBe(true))
    expect(instance.source.getSnapshot()).toMatchObject({
      sidebarWidth: 360,
      mobileNavStyle: "floating",
      blurEnabled: true,
      backgroundBlurAmount: 18,
      accentMode: "host",
      customAccentHex: "#3482ff",
      presetAccentHex: "#aabbcc",
      backgroundPalette: [{ h: 30, c: 0.1 }],
      backgroundSeedIndex: 0,
    })
  })

  it("migrates uncustomized v2 preset accent to host while preserving customized presets", async () => {
    const read = async (state: Record<string, unknown>) => {
      const storage = {
        local: {
          getItem: async () => JSON.stringify({ version: 2, state }),
          setItem: vi.fn(async () => {}),
        },
      } as unknown as PluginStorageService
      const instance = miuixShellStore.create(storage)
      disposables.push(instance)
      await waitFor(() => expect(instance.hydrated.getSnapshot()).toBe(true))
      return instance.source.getSnapshot()
    }
    expect((await read({ accentMode: "preset", presetAccentHex: "#3482ff" })).accentMode).toBe("host")
    expect((await read({ accentMode: "preset", presetAccentHex: "#ff6900" })).accentMode).toBe("preset")
    expect((await read({ accentMode: "custom", customAccentHex: "#00a88f" })).accentMode).toBe("custom")
  })

  it("uses named keyboard radio groups on mobile navigation", () => {
    stubViewport(true)
    const { instance, props } = backgroundSettings()
    const submit = vi.fn((event: Event) => event.preventDefault())
    const view = render(<form onSubmit={submit as never}><MiuixSettingsPage {...props} /></form>)
    const nav = within(view.getByRole("radiogroup", { name: "appearance.mobileNavStyle" }))
    const floating = nav.getByRole("radio", { name: "appearance.mobileNavFloating" })
    floating.focus()
    fireEvent.keyDown(floating, { key: "ArrowRight" })
    expect(instance.source.getSnapshot().mobileNavStyle).toBe("classic")
    expect(document.activeElement).toBe(nav.getByRole("radio", { name: "appearance.mobileNavClassic" }))
    expect(submit).not.toHaveBeenCalled()
  })

  it("exposes sidebar width and resets layout without submitting forms on desktop", () => {
    stubViewport(false)
    const { instance, props } = backgroundSettings()
    const submit = vi.fn((event: Event) => event.preventDefault())
    const view = render(<form onSubmit={submit as never}><MiuixSettingsPage {...props} /></form>)
    fireEvent.change(view.getByRole("slider", { name: "appearance.sidebarWidth" }), { target: { value: "320" } })
    expect(instance.source.getSnapshot().sidebarWidth).toBe(320)
    fireEvent.click(view.getByRole("radio", { name: "appearance.sidebarDocked" }))
    expect(instance.source.getSnapshot().sidebarStyle).toBe("docked")
    fireEvent.change(view.getByRole("slider", { name: "appearance.cornerRadius" }), { target: { value: "22" } })
    expect(instance.source.getSnapshot().radiusBasePx).toBe(22)
    fireEvent.click(view.getByRole("radio", { name: "appearance.sliderLine" }))
    expect(instance.source.getSnapshot().sliderStyle).toBe("line")
    fireEvent.click(view.getByRole("switch", { name: "appearance.ambientGlow" }))
    expect(instance.source.getSnapshot().ambientGlow).toBe(false)
    fireEvent.click(view.getByRole("switch", { name: "appearance.blur" }))
    expect(instance.source.getSnapshot().blurEnabled).toBe(false)
    fireEvent.click(view.getByRole("button", { name: "common.reset" }))
    expect(instance.source.getSnapshot().sidebarWidth).toBe(268)
    expect(instance.source.getSnapshot().sidebarStyle).toBe("floating")
    expect(instance.source.getSnapshot().radiusBasePx).toBe(16)
    expect(instance.source.getSnapshot().sliderStyle).toBe("capsule")
    expect(instance.source.getSnapshot().ambientGlow).toBe(true)
    expect(submit).not.toHaveBeenCalled()
  })

  it("shows only the current viewport's navigation settings", () => {
    stubViewport(true)
    const mobile = backgroundSettings()
    const mobileView = render(<MiuixSettingsPage {...mobile.props} />)
    expect(mobileView.getByRole("radiogroup", { name: "appearance.mobileNavStyle" })).toBeTruthy()
    expect(mobileView.getByRole("radiogroup", { name: "appearance.mobileNavLabels" })).toBeTruthy()
    expect(mobileView.getByRole("switch", { name: "appearance.largeTitle" })).toBeTruthy()
    expect(mobileView.queryByRole("radiogroup", { name: "appearance.sidebarMode" })).toBeNull()
    expect(mobileView.queryByRole("slider", { name: "appearance.sidebarWidth" })).toBeNull()

    cleanup()
    stubViewport(false)
    const desktop = backgroundSettings()
    const desktopView = render(<MiuixSettingsPage {...desktop.props} />)
    expect(desktopView.getByRole("radiogroup", { name: "appearance.sidebarMode" })).toBeTruthy()
    expect(desktopView.getByRole("slider", { name: "appearance.sidebarWidth" })).toBeTruthy()
    expect(desktopView.queryByRole("radiogroup", { name: "appearance.mobileNavStyle" })).toBeNull()
    expect(desktopView.queryByRole("radiogroup", { name: "appearance.mobileNavLabels" })).toBeNull()
    expect(desktopView.queryByRole("switch", { name: "appearance.largeTitle" })).toBeNull()
  })

  it("keeps invalid HEX drafts visible but restores reset and external color changes", () => {
    const { instance, props } = backgroundSettings()
    instance.actions.setAccentMode("custom")
    const view = render(<MiuixSettingsPage {...props} />)
    const input = view.getByRole("textbox", { name: "background.customHex" }) as HTMLInputElement
    fireEvent.change(input, { target: { value: "#00a88f" } })
    expect(instance.source.getSnapshot().customAccentHex).toBe("#00a88f")
    fireEvent.change(input, { target: { value: "#oops" } })
    expect(input.value).toBe("#oops")
    expect(input.getAttribute("aria-invalid")).toBe("true")
    act(() => instance.actions.setCustomAccentHex("#ff6900"))
    expect(input.value).toBe("#ff6900")
    fireEvent.change(view.getByRole("slider", { name: "background.customHue" }), { target: { value: "210" } })
    expect(instance.source.getSnapshot().customAccentHex).not.toBe("#ff6900")
    fireEvent.change(view.getByRole("slider", { name: "background.customChroma" }), { target: { value: "0" } })
    const gray = instance.source.getSnapshot().customAccentHex
    expect(gray.slice(1, 3)).toBe(gray.slice(3, 5))
    expect(gray.slice(3, 5)).toBe(gray.slice(5, 7))
    fireEvent.click(view.getByRole("button", { name: "common.reset" }))
    fireEvent.click(view.getByRole("button", { name: "background.accentCustom" }))
    expect((view.getByRole("textbox", { name: "background.customHex" }) as HTMLInputElement).value).toBe("#3482ff")
  })

  it("keeps Hue and Saturation sliders independent without coupling or losing Hue at zero saturation", () => {
    const { instance, props } = backgroundSettings()
    instance.actions.setAccentMode("custom")
    instance.actions.setCustomAccentHex("#3482ff")
    const view = render(<MiuixSettingsPage {...props} />)
    const hueSlider = () => view.getByRole("slider", { name: "background.customHue" }) as HTMLInputElement
    const chromaSlider = () => view.getByRole("slider", { name: "background.customChroma" }) as HTMLInputElement
    expect(hueSlider().closest(".miuix-slider")?.getAttribute("data-variant")).toBe("line")
    expect(chromaSlider().closest(".miuix-slider")?.getAttribute("data-variant")).toBe("line")

    const initialChroma = chromaSlider().value
    for (const hue of ["30", "140", "195", "310"]) {
      fireEvent.change(hueSlider(), { target: { value: hue } })
      expect(hueSlider().value).toBe(hue)
      expect(chromaSlider().value).toBe(initialChroma)
    }

    fireEvent.change(hueSlider(), { target: { value: "215" } })
    fireEvent.change(chromaSlider(), { target: { value: "0" } })
    expect(hueSlider().value).toBe("215")
    expect(chromaSlider().value).toBe("0")

    fireEvent.change(chromaSlider(), { target: { value: "0.24" } })
    expect(hueSlider().value).toBe("215")
    expect(chromaSlider().value).toBe("0.24")
  })

  it("recovers upload and removal controls after failures, even when the stored image URL cannot load", async () => {
    const { instance, props } = backgroundSettings()
    instance.actions.setBackgroundImage("missing-wallpaper.jpg")
    const saveBackground = vi.fn(async () => { throw new Error("write failed") })
    const removeBackground = vi.fn(async () => { throw new Error("delete failed") })
    const view = render(<MiuixSettingsPage {...props} saveBackground={saveBackground} removeBackground={removeBackground} />)
    const remove = view.getByRole("button", { name: "background.remove" }) as HTMLButtonElement
    fireEvent.click(remove)
    await waitFor(() => expect(view.getByRole("status").textContent).toBe("background.removeFailed"))
    expect(remove.disabled).toBe(false)
    const input = view.getByLabelText("background.upload")
    fireEvent.change(input, { target: { files: [new File(["text"], "bad.txt", { type: "text/plain" })] } })
    expect(saveBackground).not.toHaveBeenCalled()
    fireEvent.change(input, { target: { files: [new File(["image"], "good.png", { type: "image/png" })] } })
    await waitFor(() => expect(saveBackground).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(view.getByRole("button", { name: "background.replace" }).hasAttribute("disabled")).toBe(false))
    expect(view.getByRole("status").textContent).toBe("background.unsupported")
  })

  it("does not inject controls until MIUIX is the known active shell", () => {
    const base = settings()
    const view = render(<AppearanceControls {...{
      ...base,
      usePreference: () => undefined,
      navigate: vi.fn(),
      restoreShell: vi.fn(),
    } as unknown as AppearanceControlsProps} />)
    expect(view.queryByRole("button", { name: "controls.open" })).toBeNull()
  })

  it("loads scoped CSS on MiuixSettingsPage when rendered outside MiuixShell without leaking to documentElement", () => {
    const { instance, props } = backgroundSettings()
    const appearanceSource = createObservableSource<AppearanceSnapshot>({
      colorMode: "light",
      resolvedColorMode: "light",
      isDark: false,
    })
    const useAppearance = <R = AppearanceSnapshot,>(selector?: (value: AppearanceSnapshot) => R): R => {
      const value = useSyncExternalStore(appearanceSource.subscribe, appearanceSource.getSnapshot)
      return selector ? selector(value) : (value as R)
    }
    const view = render(<MiuixSettingsPage {...props} useAppearance={useAppearance} />)

    const root = view.container.querySelector("[data-miuix-settings-root]")!
    expect(root.getAttribute("data-dark")).toBe("false")
    expect(view.container.querySelectorAll("style[data-miuix-settings-tokens]")).toHaveLength(1)
    expect(view.container.querySelectorAll("style[data-miuix-settings-skin]")).toHaveLength(1)
    expect(view.container.querySelectorAll("style[data-miuix-settings-styles]")).toHaveLength(1)

    const fileInput = view.getByLabelText("background.upload")
    expect(getComputedStyle(fileInput).display).toBe("none")
    expect(getComputedStyle(root).getPropertyValue("--m-color-surface-container").trim()).toBe("#ffffff")
    expect(document.documentElement.dataset.orahakoShell).toBeUndefined()
    expect(getComputedStyle(document.documentElement).getPropertyValue("--m-color-surface")).toBe("")

    act(() => appearanceSource.set({ colorMode: "dark", resolvedColorMode: "dark", isDark: true }))
    expect(root.getAttribute("data-dark")).toBe("true")
    expect(getComputedStyle(root).getPropertyValue("--m-color-surface-container").trim()).toBe("#1c1c1e")

    act(() => instance.actions.setCardStyle("glass"))
    expect(root.getAttribute("data-card-style")).toBe("glass")
    expect(getComputedStyle(root).getPropertyValue("--m-card-opacity").trim()).toBe("0.88")
  })

  it("omits duplicate scoped settings and controls style tags when inside MiuixShell", () => {
    const { props } = backgroundSettings()
    const view = render(
      <MiuixShellStyleContext.Provider value={true}>
        <MiuixSettingsPage {...props} />
        <AppearanceControls
          {...({
            ...settings(),
            usePreference: () => ({ activeShell: "community.shell.miuix:miuix" }),
            navigate: vi.fn(),
            restoreShell: vi.fn(),
          } as unknown as AppearanceControlsProps)}
        />
      </MiuixShellStyleContext.Provider>,
    )
    expect(view.container.querySelector("style[data-miuix-settings-tokens]")).toBeNull()
    expect(view.container.querySelector("style[data-miuix-settings-skin]")).toBeNull()
    expect(view.container.querySelector("style[data-miuix-settings-styles]")).toBeNull()
    expect(view.container.querySelector("style[data-miuix-controls-styles]")).toBeNull()
  })

  it("injects controls styles outside MiuixShell without applying an item divider to the first row", () => {
    const view = render(
      <AppearanceControls
        {...({
          ...settings(),
          usePreference: () => ({ activeShell: "orahako.shell:default" }),
          activateShell: vi.fn(),
          navigate: vi.fn(),
          restoreShell: vi.fn(),
        } as unknown as AppearanceControlsProps)}
      />,
    )
    const style = view.container.querySelector("style[data-miuix-controls-styles]")
    expect(style?.textContent).toContain("var(--m-color-divider-line, var(--border))")
    const controls = view.container.querySelector(".miuix-controls")!
    const openBtn = view.getByRole("button", { name: "controls.open" })
    const activateBtn = view.getByRole("button", { name: "controls.activateShell" })
    expect(controls.children[0]?.tagName).toBe("STYLE")
    expect(openBtn.matches(".miuix-controls > :not(style) + :not(style)")).toBe(false)
    expect(activateBtn.matches(".miuix-controls > :not(style) + :not(style)")).toBe(true)
  })

  it("shows an inactive-shell prompt with quick enable button and hides the two removed hints", () => {
    const { props } = backgroundSettings()
    const preference = createObservableSource<PluginHostPreferenceSnapshot>({ activeShell: "orahako.shell:default" })
    const usePreference = <R = PluginHostPreferenceSnapshot>(selector?: (v: PluginHostPreferenceSnapshot) => R): R => {
      const value = useSyncExternalStore(preference.subscribe, preference.getSnapshot)
      return selector ? selector(value) : (value as R)
    }
    const activateShell = vi.fn(() => preference.set({ activeShell: "community.shell.miuix:miuix" }))
    const view = render(<MiuixSettingsPage {...props} usePreference={usePreference} activateShell={activateShell} />)

    expect(view.queryByText("appearance.description")).toBeNull()
    expect(view.queryByText("appearance.resetDescription")).toBeNull()

    const notice = view.getByTestId("miuix-shell-inactive-notice")
    expect(within(notice).getByText("appearance.shellInactiveTitle")).toBeTruthy()
    expect(within(notice).getByText("appearance.shellInactiveDescription")).toBeTruthy()
    fireEvent.click(within(notice).getByRole("button", { name: "controls.activateShell" }))
    expect(activateShell).toHaveBeenCalledTimes(1)
    expect(view.queryByTestId("miuix-shell-inactive-notice")).toBeNull()

    act(() => preference.set({ activeShell: "orahako.shell:default" }))
    view.rerender(
      <MiuixShellStyleContext.Provider value={true}>
        <MiuixSettingsPage
          {...props}
          usePreference={usePreference}
          activateShell={activateShell}
        />
      </MiuixShellStyleContext.Provider>,
    )
    expect(view.queryByTestId("miuix-shell-inactive-notice")).toBeNull()
  })
})

describe("MIUIX wallpaper media", () => {
  it("clears nullable tokens without deleting storage and serializes removal before a new URL", async () => {
    const deletion = Promise.withResolvers<void>()
    const nativeFs = {
      writeBase64: vi.fn(async () => {}),
      deleteFile: vi.fn(() => deletion.promise),
      getFileUrl: vi.fn(async () => "https://example.com/current.png"),
    }
    const media = new MiuixBackgroundMedia({ isNative: () => true, nativeFs })
    disposables.push(media)
    await media.syncToken("miuix-background.jpg")
    expect(media.urlSource.getSnapshot()).toBe("https://example.com/current.png")
    await media.syncToken(null)
    expect(media.urlSource.getSnapshot()).toBeNull()
    expect(nativeFs.deleteFile).not.toHaveBeenCalled()
    const removing = media.remove()
    const loading = media.syncToken("https://example.com/new.png")
    await waitFor(() => expect(nativeFs.deleteFile).toHaveBeenCalledTimes(1))
    expect(media.urlSource.getSnapshot()).toBeNull()
    deletion.resolve()
    await Promise.all([removing, loading])
    expect(media.urlSource.getSnapshot()).toBe("https://example.com/new.png")
    media.dispose()
    expect(media.urlSource.getSnapshot()).toBeNull()
  })
})
