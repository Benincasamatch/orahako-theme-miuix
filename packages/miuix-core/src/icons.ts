export interface MiuixIconDefinition {
  readonly viewBox: string
  readonly paths: readonly string[]
}

/** Inline MIUIX vector paths; the shell renders them without an icon package dependency. */
export const MIUIX_ICON_PATHS = {
  back: {
    viewBox: "0 0 24 24",
    paths: ["M15.5 4.5 8 12l7.5 7.5", "M8.5 12H21"],
  },
  arrowRight: {
    viewBox: "0 0 24 24",
    paths: ["M4 12h15", "M13 6l6 6-6 6"],
  },
  arrowUpDown: {
    viewBox: "0 0 24 24",
    paths: ["M7 4v16", "M3.5 16.5 7 20l3.5-3.5", "M17 20V4", "M13.5 7.5 17 4l3.5 3.5"],
  },
  check: {
    viewBox: "0 0 24 24",
    paths: ["M4.5 12.5 9.5 17.5 19.5 6.5"],
  },
  search: {
    viewBox: "0 0 24 24",
    paths: ["M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z", "M16 16l5 5"],
  },
  refresh: {
    viewBox: "0 0 24 24",
    paths: ["M20 12a8 8 0 1 1-2.34-5.66", "M20 4v6h-6"],
  },
  sun: {
    viewBox: "0 0 24 24",
    paths: [
      "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z",
      "M12 2v2",
      "M12 20v2",
      "M4.93 4.93l1.42 1.42",
      "M17.65 17.65l1.42 1.42",
      "M2 12h2",
      "M20 12h2",
      "M4.93 19.07l1.42-1.42",
      "M17.65 6.35l1.42-1.42",
    ],
  },
  moon: {
    viewBox: "0 0 24 24",
    paths: ["M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.6 8.6 0 1 0 20.5 14.2Z"],
  },
  settings: {
    viewBox: "0 0 24 24",
    paths: [
      "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
      "M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.11A1.7 1.7 0 0 0 8.9 19.3a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.11A1.7 1.7 0 0 0 4.7 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.11a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.11a1.7 1.7 0 0 0 1.56 1H21a2 2 0 1 1 0 4h-.11a1.7 1.7 0 0 0-1.49 1Z",
    ],
  },
  sidebarToggle: {
    viewBox: "0 0 24 24",
    paths: ["M4 5h16v14H4z", "M10 5v14"],
  },
  home: {
    viewBox: "0 0 24 24",
    paths: ["M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1Z"],
  },
  palette: {
    viewBox: "0 0 24 24",
    paths: [
      "M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-1.4 3.4A1.7 1.7 0 0 1 12 21Z",
      "M8 10h.01",
      "M12 7h.01",
      "M16 10h.01",
    ],
  },
  image: {
    viewBox: "0 0 24 24",
    paths: ["M4 5h16v14H4z", "M4 16l4.5-4.5L13 16l3-3 4 4", "M9 9.5h.01"],
  },
} as const satisfies Record<string, MiuixIconDefinition>

export type MiuixIconName = keyof typeof MIUIX_ICON_PATHS
