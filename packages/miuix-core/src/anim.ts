export interface FolmeSpringConfig {
  readonly type: "spring"
  readonly stiffness: number
  readonly damping: number
  readonly mass: number
}

export type MiuixEasing = (progress: number) => number

/**
 * MIUIX Folme spring: `dampingRatio` is ζ, `stiffness` is k (mass fixed at 1),
 * so the renderer can derive `damping = 2ζ√k`.
 */
export function folmeSpring(dampingRatio: number, stiffness: number): FolmeSpringConfig {
  const ratio = Math.max(0, dampingRatio)
  const k = Math.max(0, stiffness)
  return {
    type: "spring",
    stiffness: k,
    damping: 2 * ratio * Math.sqrt(k),
    mass: 1,
  }
}

/** MIUIX response form: response is the natural period in seconds. */
export function folmeSpringByResponse(dampingRatio: number, response: number): FolmeSpringConfig {
  const seconds = Math.max(0.01, response)
  return folmeSpring(dampingRatio, (2 * Math.PI / seconds) ** 2)
}

export function accelerateEasing(factor = 1): MiuixEasing {
  const power = 2 * Math.max(0.1, factor)
  return (progress) => Math.min(1, Math.max(0, progress)) ** power
}

export function decelerateEasing(factor = 1): MiuixEasing {
  const power = 2 * Math.max(0.1, factor)
  return (progress) => 1 - (1 - Math.min(1, Math.max(0, progress))) ** power
}

export function sinOutEasing(progress: number): number {
  return Math.sin((Math.min(1, Math.max(0, progress)) * Math.PI) / 2)
}

export const MIUIX_SPRINGS = {
  /** Large-title expand / collapse. */
  topBarShow: folmeSpringByResponse(1.0, 0.3),
  topBarHide: folmeSpringByResponse(1.0, 0.15),
  /** Scroll-release snap after a half-open collapse. */
  topBarSnap: folmeSpringByResponse(1.0, 0.25),
  /** Floating navigation capsule highlight travel. */
  navCapsule: folmeSpringByResponse(0.85, 0.32),
  /** Bottom sheet / dialog entry. */
  sheetEnter: folmeSpringByResponse(0.9, 0.38),
  /** Page outlet transition. */
  pageEnter: folmeSpringByResponse(0.92, 0.36),
  /** Pressed surface sink. */
  cardSink: folmeSpringByResponse(1.0, 0.2),
} as const satisfies Record<string, FolmeSpringConfig>
