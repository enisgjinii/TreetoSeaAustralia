"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

/**
 * Radix slider wrapped in the studio's language: a hairline track, a quiet
 * filled range and a single rounded thumb. Labels are passed down to the thumb
 * so the control announces itself the way the rest of the studio does.
 */
function Slider({
  className,
  label,
  valueText,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  label?: string;
  valueText?: string;
}) {
  return (
    <SliderPrimitive.Root
      className={cn("relative flex w-full touch-none select-none items-center", className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-px w-full grow bg-[var(--line-strong)]">
        <SliderPrimitive.Range className="absolute h-full bg-[var(--text)]/55" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={label}
        aria-valuetext={valueText}
        className={cn(
          "block size-[9px] rounded-full bg-[var(--text)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--text)_12%,transparent)]",
          "transition-[box-shadow,transform] duration-200 hover:scale-110",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text)]/25",
          "disabled:pointer-events-none disabled:opacity-50",
        )}
      />
    </SliderPrimitive.Root>
  );
}

export { Slider };
