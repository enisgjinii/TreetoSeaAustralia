"use client";

import { useState } from "react";
import { ArrowUpRight, Info, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUiStore } from "@/stores/ui-store";
import { useThemeMode } from "@/hooks/useThemeMode";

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
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} appearance`}
      className="grid size-9 place-items-center rounded-full text-[var(--text-secondary)] transition duration-200 hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]"
    >
      {theme === "dark" ? <Sun className="size-[17px]" /> : <Moon className="size-[17px]" />}
    </button>
  );
}

export function SiteHeader() {
  const setEnquiryOpen = useUiStore((state) => state.setEnquiryOpen);
  const [conceptOpen, setConceptOpen] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-[var(--line)] bg-[var(--nav-bg)] backdrop-blur-2xl">
        <div className="mx-auto flex h-full w-full max-w-[1800px] items-center justify-between px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5" aria-label="Tree to Sea — The Studio">
            <span className="grid size-7 place-items-center rounded-[9px] bg-[var(--text)] text-[var(--bg)]">
              <TreeMark className="size-4" />
            </span>
            <span className="flex items-baseline gap-2">
              <span className="text-[15px] font-semibold tracking-[-0.025em]">Tree to Sea</span>
              <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
                The Studio
              </span>
            </span>
          </a>

          <div className="flex items-center gap-1">
            <span className="mr-2 hidden items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-secondary)] sm:inline-flex">
              <span className="size-1.5 rounded-full bg-[var(--timber)]" />
              Independent concept
            </span>
            <button
              type="button"
              onClick={() => setConceptOpen(true)}
              aria-label="About this concept"
              className="grid size-9 place-items-center rounded-full text-[var(--text-secondary)] transition duration-200 hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-[var(--text)]"
            >
              <Info className="size-[17px]" />
            </button>
            <ThemeToggle />
            <Button
              size="sm"
              className="ml-1.5 h-8 gap-1.5 px-3.5 text-[12px]"
              onClick={() => setEnquiryOpen(true)}
            >
              Enquire
              <ArrowUpRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </header>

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
                A manufacturing specification, a product range, or an offer of sale. No prices,
                lead times, availability or performance claims are represented.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[var(--text)]">Model provenance</p>
              <p className="mt-1">
                The Traditional Fish body is based on a supplied reference mesh — the Ventana
                Boneyard Treefish 6&apos;6&quot; — re-materialed for this concept. The Splinter and Indo
                Gun are procedurally generated forms. None of the models are Tree to Sea assets or
                manufacturing data.
              </p>
            </div>
            <div className="flex flex-col gap-2 border-t border-[var(--line)] pt-4 sm:flex-row">
              <Button
                size="md"
                className="flex-1 justify-between"
                onClick={() => {
                  setConceptOpen(false);
                  setEnquiryOpen(true);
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
