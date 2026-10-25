/**
 * One authoritative clock for the play experience. Every part of the scene reads
 * the same normalised time, so the camera, water and droplets can never drift
 * apart or spawn competing animation loops.
 *
 * Timeline (normalised):
 *   0.00 – 0.16  intro      UI steps back, camera starts its dolly
 *   0.16 – 0.34  approach   water gathers behind and around the boards
 *   0.34 – 0.62  splash     crest, spray and droplets at full energy
 *   0.62 – 0.86  settle     water drains, droplets fall, foam dissolves
 *   0.86 – 1.00  restore    camera and controls return
 */

export const CINEMATIC_MS = 7200;
export const CINEMATIC_SECONDS = CINEMATIC_MS / 1000;
export const REDUCED_CINEMATIC_MS = 1500;

export const PHASE = {
  introEnd: 0.16,
  approachEnd: 0.34,
  splashEnd: 0.62,
  settleEnd: 0.86,
} as const;

interface Clock {
  startedAt: number;
  duration: number;
  reduced: boolean;
}

let clock: Clock | null = null;

export function startCinematic(reduced: boolean) {
  clock = {
    startedAt: performance.now(),
    duration: reduced ? REDUCED_CINEMATIC_MS : CINEMATIC_MS,
    reduced,
  };
}

export function stopCinematic() {
  clock = null;
}

/** Normalised progress, or `null` when nothing is playing. */
export function cinematicTime(): number | null {
  if (!clock) return null;
  const progress = (performance.now() - clock.startedAt) / clock.duration;
  return Math.min(1, Math.max(0, progress));
}

/** Seconds elapsed since playback started, or `null` when idle. */
export function cinematicSeconds(): number | null {
  if (!clock) return null;
  return Math.max(0, (performance.now() - clock.startedAt) / 1000);
}

export function cinematicReduced() {
  return clock?.reduced ?? false;
}

/** Ramps 0 → 1 between `from` and `to`. */
export function smooth(t: number, from: number, to: number) {
  if (to <= from) return t >= to ? 1 : 0;
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * (3 - 2 * x);
}

/** 0 → 1 → 0 across a window, with soft shoulders. */
export function band(t: number, start: number, end: number, shoulder = 0.08) {
  return Math.min(smooth(t, start, start + shoulder), 1 - smooth(t, end - shoulder, end));
}
