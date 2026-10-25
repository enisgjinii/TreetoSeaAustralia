import type { Transition, Variants } from "motion/react";

/**
 * One motion language for the whole studio.
 *
 * `easeSettle` mirrors the curve the sheet already used, so CSS and Motion
 * transitions feel like the same hand shaped them.
 */
export const easeSettle: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const easeSwell: [number, number, number, number] = [0.32, 0.72, 0, 1];

export const transitionFast: Transition = { duration: 0.22, ease: easeSettle };
export const transitionBase: Transition = { duration: 0.46, ease: easeSettle };
export const transitionSlow: Transition = { duration: 0.72, ease: easeSettle };

export const springSoft: Transition = { type: "spring", stiffness: 340, damping: 32, mass: 0.85 };
export const springSettle: Transition = { type: "spring", stiffness: 250, damping: 30, mass: 1.05 };

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: transitionBase },
  exit: { opacity: 0, transition: transitionFast },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: transitionBase },
  exit: { opacity: 0, y: -10, transition: transitionFast },
};

export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -18 },
  show: { opacity: 1, y: 0, transition: transitionBase },
  exit: { opacity: 0, y: -14, transition: transitionFast },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 30 },
  show: { opacity: 1, x: 0, transition: springSettle },
  exit: { opacity: 0, x: 22, transition: transitionFast },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -26 },
  show: { opacity: 1, x: 0, transition: springSettle },
  exit: { opacity: 0, x: -18, transition: transitionFast },
};

export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.82 },
  show: { opacity: 1, scale: 1, transition: springSoft },
  exit: { opacity: 0, scale: 0.86, transition: transitionFast },
};

export const riseIn: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: springSettle },
  exit: { opacity: 0, y: 14, scale: 0.985, transition: transitionFast },
};

/** Parent variant that lets children arrive one after another. */
export function stagger(staggerChildren = 0.06, delayChildren = 0): Variants {
  return {
    hidden: {},
    show: { transition: { staggerChildren, delayChildren } },
  };
}
