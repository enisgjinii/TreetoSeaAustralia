/**
 * One authoritative clock for the ocean journey. The camera, the carried board,
 * the water and the UI all read the same time, so nothing can drift apart or
 * spawn a competing animation loop.
 *
 * The clock pauses while the tab is hidden, so a returning visitor resumes the
 * film where they left it instead of landing in the middle of the ending.
 */

export const CINEMATIC_MS = 12000;
export const CINEMATIC_SECONDS = CINEMATIC_MS / 1000;
/** Reduced motion: one calm crossfade to a still shot, no travel. */
export const REDUCED_CINEMATIC_MS = 3200;

export type JourneyPhase =
  | "idle"
  | "selection"
  | "pickup"
  | "carrying"
  | "waterEntry"
  | "placing"
  | "floating"
  | "heroShot"
  | "restoring";

/** Seconds at which each phase starts on the master timeline. */
export const TIMELINE = {
  pickup: 1.2,
  carrying: 3.0,
  waterEntry: 5.0,
  placing: 7.0,
  floating: 9.0,
  heroShot: 10.5,
  restoring: 11.0,
  end: 12.0,
} as const;

interface Clock {
  startedAt: number;
  duration: number;
  reduced: boolean;
  pausedAt: number | null;
}

let clock: Clock | null = null;
let listening = false;

function onVisibility() {
  if (!clock) return;
  if (document.hidden) {
    clock.pausedAt = performance.now();
  } else if (clock.pausedAt !== null) {
    clock.startedAt += performance.now() - clock.pausedAt;
    clock.pausedAt = null;
  }
}

/** Development only: `window.__journeyAt = 8.4` freezes the film at that second. */
function frozenMs() {
  if (process.env.NODE_ENV === "production" || typeof window === "undefined") return null;
  const at = (window as unknown as { __journeyAt?: number }).__journeyAt;
  return typeof at === "number" ? at * 1000 : null;
}

function elapsedMs(current: Clock) {
  const frozen = frozenMs();
  if (frozen !== null) return frozen;
  return (current.pausedAt ?? performance.now()) - current.startedAt;
}

export function startCinematic(reduced: boolean) {
  clock = {
    startedAt: performance.now(),
    duration: reduced ? REDUCED_CINEMATIC_MS : CINEMATIC_MS,
    reduced,
    pausedAt: typeof document !== "undefined" && document.hidden ? performance.now() : null,
  };
  if (!listening && typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibility);
    listening = true;
  }
}

export function stopCinematic() {
  clock = null;
  if (listening && typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", onVisibility);
    listening = false;
  }
}

/** Normalised progress, or `null` when nothing is playing. */
export function cinematicTime(): number | null {
  if (!clock) return null;
  return Math.min(1, Math.max(0, elapsedMs(clock) / clock.duration));
}

/** Seconds on the master timeline, or `null` when idle. */
export function cinematicSeconds(): number | null {
  if (!clock) return null;
  return Math.min(clock.duration / 1000, Math.max(0, elapsedMs(clock) / 1000));
}

export function cinematicReduced() {
  return clock?.reduced ?? false;
}

export function journeyPhase(seconds: number | null): JourneyPhase {
  if (seconds === null) return "idle";
  if (seconds < TIMELINE.pickup) return "selection";
  if (seconds < TIMELINE.carrying) return "pickup";
  if (seconds < TIMELINE.waterEntry) return "carrying";
  if (seconds < TIMELINE.placing) return "waterEntry";
  if (seconds < TIMELINE.floating) return "placing";
  if (seconds < TIMELINE.heroShot) return "floating";
  if (seconds < TIMELINE.restoring) return "heroShot";
  return "restoring";
}

/** Ramps 0 → 1 between `from` and `to` with a smoothstep. */
export function ramp(t: number, from: number, to: number) {
  if (to <= from) return t >= to ? 1 : 0;
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * (3 - 2 * x);
}

/** Gentler start and stop than `ramp`. */
export function smoother(t: number, from: number, to: number) {
  if (to <= from) return t >= to ? 1 : 0;
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
