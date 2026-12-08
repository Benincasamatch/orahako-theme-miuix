import type { DerivedComponentProps, ObservableSource, PluginHostPreferenceSnapshot } from "@orahako/sdk"
import { GroupedListItem } from "@orahako/ui-primitives"
import { RotateCcw, SlidersHorizontal, Sparkles } from "lucide-react"

import { MIUIX_CONTROLS_CSS } from "../chrome-styles"
import { useInMiuixShell } from "../shell-styles"


interface AppearanceControlsInject {
  hooks: {
    preference: ObservableSource<PluginHostPreferenceSnapshot | undefined>
  }
  navigate: (pageId: string) => void
  restoreShell: () => void
  activateShell?: () => void
}

export type AppearanceControlsProps = DerivedComponentProps<
  Record<string, never>,
  typeof import("../dictionary").miuixShellDictionary,
  undefined,
  undefined,
  AppearanceControlsInject
>

export const MIUIX_SHELL_ID = "community.shell.miuix:miuix"

export function AppearanceControls({
  t,
  usePreference,
  navigate,
  restoreShell,
  activateShell,
}: AppearanceControlsProps) {
  const preference = usePreference()
  const inMiuixShell = useInMiuixShell()
  if (preference === undefined) {
    return null
  }
  const styles = !inMiuixShell ? <style data-miuix-controls-styles>{MIUIX_CONTROLS_CSS}</style> : null
  const activeShell = preference.activeShell
  if (activeShell !== MIUIX_SHELL_ID) {
    if (!activateShell) {
      return null
    }
    return (
      <div className="miuix-controls">
        {styles}
        <GroupedListItem
          icon={<SlidersHorizontal className="size-4" />}
          title={t("controls.open")}
          chevron
          onClick={() => navigate("miuix-appearance")}
        />
        <GroupedListItem
          icon={<Sparkles className="size-4" />}
          title={t("controls.activateShell")}
          onClick={activateShell}
        />
      </div>
    )
  }

  return (
    <div className="miuix-controls">
      {styles}
      <GroupedListItem
        icon={<SlidersHorizontal className="size-4" />}
        title={t("controls.open")}
        chevron
        onClick={() => navigate("miuix-appearance")}
      />
      <GroupedListItem
        icon={<RotateCcw className="size-4" />}
        title={t("controls.restoreShell")}
        onClick={restoreShell}
      />
    </div>
  )
}
