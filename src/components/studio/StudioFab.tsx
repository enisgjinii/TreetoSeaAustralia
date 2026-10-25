"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { useStudioActions } from "@/hooks/useStudioActions";
import { resetStageCamera } from "@/features/surfboard/three/CameraRig";
import { cn, journeyVeil } from "@/lib/utils";
import { springSoft } from "@/lib/motion";

const itemClass = (active: boolean) =>
  cn(
    "transition-colors",
    active ? "text-[var(--text)]" : "text-[var(--text-secondary)] hover:text-[var(--text)]",
  );

/**
 * Auto-rotate, reset, export and enquiry folded into one quiet button, so the
 * stage keeps only the controls people use while looking at the board.
 */
export function StudioFab() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const autoRotate = useStudioStore((state) => state.autoRotate);
  const toggleAutoRotate = useStudioStore((state) => state.toggleAutoRotate);
  const reset = useStudioStore((state) => state.reset);
  const setEnquiryOpen = useUiStore((state) => state.setEnquiryOpen);
  const pushToast = useUiStore((state) => state.pushToast);
  const dimmed = useUiStore((state) => state.cinematic === "playing");
  const { takeSnapshot } = useStudioActions();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const run = (fn: () => void) => {
    fn();
    setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "pointer-events-none absolute bottom-[92px] right-3 z-40 flex flex-col items-end gap-2 lg:bottom-5 lg:right-5",
        dimmed && journeyVeil,
      )}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="fab-menu"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={springSoft}
            className="pointer-events-auto flex flex-col items-end gap-3 text-[12px] font-medium"
          >
            <button
              type="button"
              onClick={() => run(() => setEnquiryOpen(true))}
              className="text-[var(--text)]"
            >
              Enquire
            </button>
            <button
              type="button"
              aria-pressed={autoRotate}
              onClick={() => run(toggleAutoRotate)}
              className={itemClass(autoRotate)}
            >
              Auto-rotate
            </button>
            <button
              type="button"
              onClick={() =>
                run(() => {
                  reset();
                  resetStageCamera();
                  pushToast({
                    title: "Studio reset",
                    description: "Back to the first concept study.",
                    tone: "info",
                  });
                })
              }
              className={itemClass(false)}
            >
              Reset
            </button>
            <button type="button" onClick={() => run(takeSnapshot)} className={itemClass(false)}>
              Export
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={open ? "Close studio actions" : "Studio actions"}
        className="pointer-events-auto grid size-10 place-items-center rounded-full bg-[var(--text)] text-[var(--bg)] shadow-[0_12px_30px_-12px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:brightness-110 active:scale-95"
      >
        <Plus className={cn("size-4 transition-transform duration-300", open && "rotate-45")} />
      </button>
    </div>
  );
}
