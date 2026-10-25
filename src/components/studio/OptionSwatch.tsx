"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { springSoft } from "@/lib/motion";

/**
 * One circular option: the selected state is an offset ink ring, so every
 * picker in the studio — shape, timber, finish, fins — speaks the same way.
 */
export function OptionSwatch({
  active,
  onClick,
  ariaLabel,
  label,
  size = "md",
  ringOffset = "surface",
  className,
  children,
}: {
  active: boolean;
  onClick: () => void;
  ariaLabel: string;
  label?: string;
  size?: "sm" | "md";
  /** `clear` leaves the gap behind the ring open for chrome that floats on the stage. */
  ringOffset?: "surface" | "clear";
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel}
      whileTap={{ scale: 0.92 }}
      transition={springSoft}
      className={cn("group flex flex-col items-center", label ? "gap-2.5" : "", className)}
    >
      <span
        className={cn(
          "relative grid shrink-0 place-items-center rounded-full transition-[box-shadow] duration-200",
          size === "md" ? "size-11" : "size-9",
          active
            ? cn(
                "ring-2 ring-[var(--text)] ring-offset-[3px]",
                ringOffset === "clear" ? "ring-offset-transparent" : "ring-offset-[var(--surface)]",
              )
            : "ring-1 ring-[var(--line)] group-hover:ring-[var(--line-strong)]",
        )}
      >
        {children}
      </span>
      {label ? (
        <span
          className={cn(
            "text-[10px] leading-none transition-colors",
            active ? "text-[var(--text)]" : "text-[var(--text-muted)]",
          )}
        >
          {label}
        </span>
      ) : null}
    </motion.button>
  );
}
