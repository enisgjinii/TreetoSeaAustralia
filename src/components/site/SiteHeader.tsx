"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Bookmark, Moon, RotateCcw, Share2, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useUiStore } from "@/stores/ui-store";
import { useStudioStore } from "@/stores/studio-store";
import { useStudioActions } from "@/hooks/useStudioActions";
import { useThemeMode } from "@/hooks/useThemeMode";
import { resetStageCamera } from "@/features/surfboard/three/CameraRig";
import { copyText } from "@/lib/utils";
import { springSettle, springSoft, transitionBase } from "@/lib/motion";

function TreeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M12 20V9.5M12 13.5c0-2.6-2.2-4.6-4.8-4.6M12 11.4c0-2.9 2.4-5.2 5.3-5.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M7 20h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function ThemeToggle() {
  const { theme, toggle } = useThemeMode();
  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} appearance`}
      whileTap={{ scale: 0.9 }}
      transition={springSoft}
      className="grid size-9 place-items-center rounded-full border border-[var(--line)] text-[var(--text-secondary)] transition-colors duration-200 hover:border-[var(--line-strong)] hover:text-[var(--text)]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ opacity: 0, rotate: -50, scale: 0.55 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 50, scale: 0.55 }}
          transition={transitionBase}
          className="grid place-items-center"
        >
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

function HeaderAction({
  label,
  icon: Icon,
  onClick,
}: {
  label: string;
  icon: typeof Bookmark;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      transition={springSoft}
      className="inline-flex h-9 items-center gap-2 rounded-full px-2.5 text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[color-mix(in_srgb,var(--text)_5%,transparent)] hover:text-[var(--text)] sm:px-3"
    >
      <Icon className="size-4" strokeWidth={1.6} />
      <span className="hidden sm:inline">{label}</span>
      <span className="sr-only sm:hidden">{label}</span>
    </motion.button>
  );
}

export function SiteHeader() {
  const pushToast = useUiStore((state) => state.pushToast);
  const reset = useStudioStore((state) => state.reset);
  const { takeSnapshot } = useStudioActions();
  const [conceptOpen, setConceptOpen] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Tree to Sea — The Studio", url });
        return;
      } catch {
        // Fall through to the clipboard when the share sheet is dismissed.
      }
    }
    const ok = await copyText(url);
    pushToast(
      ok
        ? { title: "Link copied", description: "Share this exact configuration.", tone: "success" }
        : {
            title: "Copy unavailable",
            description: "Your browser blocked clipboard access.",
            tone: "error",
          },
    );
  };

  const handleReset = () => {
    reset();
    resetStageCamera();
    pushToast({
      title: "Studio reset",
      description: "Back to the first concept study.",
      tone: "info",
    });
  };

  return (
    <>
      <motion.header
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={springSettle}
        className="fixed inset-x-0 top-0 z-50 h-16 bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] backdrop-blur-xl"
      >
        <div className="mx-auto flex h-full w-full max-w-[1800px] items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-3"
            aria-label="Tree to Sea — The Studio"
          >
            <span className="grid size-9 place-items-center rounded-full border border-[var(--line)] text-[var(--text)]">
              <TreeMark className="size-[18px]" />
            </span>
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text)] sm:inline">
              The Studio
            </span>
          </a>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Studio">
            <a
              href="#studio"
              aria-current="page"
              className="rounded-full px-3 py-2 text-[13px] font-medium text-[var(--text)]"
            >
              Surfboard
            </a>
            <button
              type="button"
              onClick={() => setConceptOpen(true)}
              className="rounded-full px-3 py-2 text-[13px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
            >
              About
            </button>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <HeaderAction label="Export" icon={Bookmark} onClick={takeSnapshot} />
            <HeaderAction label="Share" icon={Share2} onClick={share} />
            <HeaderAction label="Reset" icon={RotateCcw} onClick={handleReset} />
            <span aria-hidden className="mx-1.5 hidden h-5 w-px bg-[var(--line)] sm:block" />
            <ThemeToggle />
          </div>
        </div>
      </motion.header>

      <Dialog open={conceptOpen} onOpenChange={setConceptOpen}>
        <DialogContent className="max-w-[560px]">
          <div className="border-b border-[var(--line)] px-6 pb-5 pt-7 sm:px-8">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Concept notes
            </p>
            <DialogTitle className="mt-2">An independent concept.</DialogTitle>
            <DialogDescription className="mt-2 max-w-[48ch]">
              Tree to Sea — The Studio is a self-initiated interactive design study by ANEN Builds.
              It is not an official Tree to Sea Australia website, product catalogue or sales
              channel.
            </DialogDescription>
          </div>
          <div className="space-y-5 px-6 py-5 text-[12px] leading-[1.75] text-[var(--text-secondary)] sm:px-8">
            <div>
              <p className="text-[11px] font-semibold text-[var(--text)]">What this is</p>
              <p className="mt-1">
                A real-time 3D exploration of surfboard shape, timber, surface finish and fin
                configuration. Every option is illustrative and intended to start a design
                conversation.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--text)]">What it is not</p>
              <p className="mt-1">
                A manufacturing specification, a product range, or an offer of sale. No prices, lead
                times, availability or performance claims are represented.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--text)]">Model provenance</p>
              <p className="mt-1">
                The Traditional Fish body is based on a supplied reference mesh — the Ventana
                Boneyard Treefish 6&apos;6&quot; — re-materialed for this concept. The Splinter and
                Indo Gun are procedurally generated forms. None of the models are Tree to Sea assets
                or manufacturing data.
              </p>
            </div>
            <div className="flex flex-col gap-2 border-t border-[var(--line)] pt-4 sm:flex-row">
              <Button
                size="md"
                className="flex-1 justify-between"
                onClick={() => {
                  setConceptOpen(false);
                  useUiStore.getState().setEnquiryOpen(true);
                }}
              >
                Start an enquiry
                <ArrowUpRight className="size-4" />
              </Button>
              <Button variant="outline" size="md" onClick={() => setConceptOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
