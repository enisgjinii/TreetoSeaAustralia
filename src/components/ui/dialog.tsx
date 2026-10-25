"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { springSettle, transitionBase, transitionFast } from "@/lib/motion";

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
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  showClose?: boolean;
}) {
  const open = React.useContext(DialogOpenContext);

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
                "fixed left-1/2 top-1/2 z-[81] w-[calc(100vw-2rem)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 focus:outline-none",
                className,
              )}
            >
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.975 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.985, transition: transitionFast }}
                transition={springSettle}
                className="relative overflow-hidden rounded-[26px] border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] shadow-[0_40px_120px_-30px_rgba(15,20,22,0.5)]"
              >
                {children}
                {showClose && (
                  <DialogPrimitive.Close
                    aria-label="Close dialog"
                    className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] text-[var(--text-secondary)] backdrop-blur transition hover:border-[var(--line-strong)] hover:text-[var(--text)]"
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
