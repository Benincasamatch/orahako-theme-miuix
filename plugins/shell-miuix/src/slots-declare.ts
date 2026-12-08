import type { PluginSlotService } from "@orahako/sdk"
import "@orahako/sdk"

declare module "@orahako/sdk" {
  interface SlotMap {
    "shell.gate": { kind: "chain"; owner: Record<string, never> }
    "shell.banner": { kind: "list"; owner: Record<string, never> }
    "shell.activity": { kind: "list"; owner: Record<string, never> }
    "shell.header.actions": { kind: "list"; owner: Record<string, never> }
    "shell.header.below": { kind: "list"; owner: Record<string, never> }
    "shell.sidebar.footer": { kind: "list"; owner: Record<string, never> }
    "shell.overlay": { kind: "list"; owner: Record<string, never> }
    "settings.appearance": { kind: "list"; owner: Record<string, never> }
  }
}

export const miuixShellChildren = {
  "shell.gate": { kind: "chain" },
  "shell.banner": { kind: "list" },
  "shell.activity": { kind: "list" },
  "shell.header.actions": { kind: "list" },
  "shell.header.below": { kind: "list" },
  "shell.sidebar.footer": { kind: "list" },
  "shell.overlay": { kind: "list" },
} as const

export function declareMiuixShellSlots(slots: PluginSlotService): void {
  const declared = new Set(slots.getSnapshot().declarations.map((declaration) => declaration.name))
  const ensure = (name: keyof typeof miuixShellChildren) => {
    if (declared.has(name)) return
    const kind = miuixShellChildren[name].kind
    if (kind === "chain") {
      slots.declare({ name, kind: "chain" })
    } else {
      slots.declare({ name, kind: "list" })
    }
  }
  ensure("shell.gate")
  ensure("shell.banner")
  ensure("shell.activity")
  ensure("shell.header.actions")
  ensure("shell.header.below")
  ensure("shell.sidebar.footer")
  ensure("shell.overlay")
  if (!declared.has("settings.appearance")) {
    slots.declare({ name: "settings.appearance", kind: "list" })
  }
}
