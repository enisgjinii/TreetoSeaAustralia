"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { springSettle, springSoft, transitionBase, transitionFast } from "@/lib/motion";

const DialogOpenContext = React.createContext(false);

export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

/**
 * Tracks the open state so the portal can animate the panel out before it unmounts.
 */
export function Dialog({
  open = false,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Root>) {
  return (
    <DialogPrimitive.Root open={open} {...props}>
      <DialogOpenContext.Provider value={open}>{children}</DialogOpenContext.Provider>
    </DialogPrimitive.Root>
  );
}

export function DialogContent({
  className,
  children,
  showClose = true,
  from = "center",
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  showClose?: boolean;
  /** `top` drops the panel in from the top edge, like a sheet. */
  from?: "center" | "top";
}) {
  const open = React.useContext(DialogOpenContext);
  const sheet = from === "top";

  return (
    <DialogPrimitive.Portal forceMount>
      <AnimatePresence>
        {open && (
          <React.Fragment key="dialog">
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={transitionBase}
                className="fixed inset-0 z-[80] bg-[var(--overlay)] backdrop-blur-[6px]"
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content
              forceMount
              {...props}
              className={cn(
                sheet
                  ? "fixed inset-x-0 top-0 z-[81] focus:outline-none"
                  : "fixed left-1/2 top-1/2 z-[81] w-[calc(100vw-2rem)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 focus:outline-none",
                !sheet && className,
              )}
            >
              <motion.div
                initial={
                  sheet
                    ? { y: "-104%", opacity: 0.4, scale: 0.97 }
                    : { opacity: 0, y: 14, scale: 0.975 }
                }
                animate={sheet ? { y: 0, opacity: 1, scale: 1 } : { opacity: 1, y: 0, scale: 1 }}
                exit={
                  sheet
                    ? {
                        y: "-104%",
                        opacity: 0,
                        scale: 0.98,
                        transition: { duration: 0.32, ease: [0.5, 0, 0.75, 0] },
                      }
                    : { opacity: 0, y: 8, scale: 0.985, transition: transitionFast }
                }
                transition={
                  sheet ? { type: "spring", stiffness: 210, damping: 27, mass: 1 } : springSettle
                }
                className={cn(
                  "relative overflow-hidden border-[var(--line)] bg-[var(--surface)] text-[var(--text)] shadow-[0_40px_120px_-30px_rgba(15,20,22,0.5)]",
                  sheet
                    ? "mx-auto w-full max-w-[640px] rounded-b-[26px] border-x border-b"
                    : "rounded-[26px] border",
                  sheet && className,
                )}
              >
                {children}
                {showClose && (
                  <DialogPrimitive.Close
                    aria-label="Close dialog"
                    className={cn(
                      "absolute z-10 grid size-9 place-items-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] text-[var(--text-secondary)] backdrop-blur transition hover:border-[var(--line-strong)] hover:text-[var(--text)]",
                      sheet ? "left-1/2 top-3 -translate-x-1/2" : "right-4 top-4",
                    )}
                  >
                    <X className="size-4" />
                  </DialogPrimitive.Close>
                )}
              </motion.div>
            </DialogPrimitive.Content>
          </React.Fragment>
        )}
      </AnimatePresence>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("font-display text-[30px] leading-[1.05] tracking-[-0.02em]", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-[13px] leading-relaxed text-[var(--text-secondary)]", className)}
      {...props}
    />
  );
}
