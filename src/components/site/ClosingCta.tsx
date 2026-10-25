"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/stores/ui-store";
import { scrollToId } from "@/lib/utils";

export function ClosingCta() {
  const setEnquiryOpen = useUiStore((state) => state.setEnquiryOpen);

  return (
    <section className="relative overflow-hidden border-t border-[var(--line)] bg-[#0e1214] text-[#f5f5f2]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(110% 80% at 70% 10%, rgba(90,140,150,0.32) 0%, rgba(18,58,72,0.18) 36%, rgba(14,18,20,0) 68%), radial-gradient(80% 60% at 20% 100%, rgba(185,139,93,0.18) 0%, rgba(14,18,20,0) 62%)",
        }}
      />
      <div
        aria-hidden
        className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.06]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-8 left-1/2 w-full -translate-x-1/2 select-none whitespace-nowrap text-center font-display text-[clamp(5rem,18vw,18rem)] leading-none tracking-[-0.04em] text-white/[0.035]"
      >
        TREE TO SEA
      </div>

      <div className="relative mx-auto flex w-full max-w-[1480px] flex-col items-center px-5 py-24 text-center sm:px-8 lg:py-32">
        <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
          <span className="h-px w-7 bg-white/25" />
          Begin a conversation
          <span className="h-px w-7 bg-white/25" />
        </div>
        <h2 className="mt-7 max-w-[13ch] font-display text-[clamp(3.4rem,7vw,7rem)] leading-[0.9] tracking-[-0.04em]">
          Begin with a <em className="text-[#cda579]">shape.</em>
        </h2>
        <p className="mt-6 max-w-[48ch] text-[12px] leading-[1.8] text-white/60 sm:text-[13px]">
          Explore the studio, carry a configuration into a conversation, or open a draft with the
          details already in place. The rest is a conversation about timber and water.
        </p>
        <div className="mt-9 flex flex-col items-center gap-2.5 sm:flex-row">
          <Button
            variant="timber"
            size="lg"
            onClick={() => scrollToId("studio")}
            className="min-w-[180px] justify-between"
          >
            Open the studio
            <ArrowRight className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => setEnquiryOpen(true)}
            className="min-w-[180px] justify-between border-white/25 text-white hover:border-white/60 hover:bg-white/5 hover:text-white"
          >
            Start an enquiry
            <ArrowUpRight className="size-4" />
          </Button>
        </div>
        <p className="mt-10 max-w-[58ch] text-[8px] leading-[1.7] uppercase tracking-[0.14em] text-white/30">
          Independent concept demonstration by ANEN Builds · Not an official Tree to Sea website ·
          No pricing or availability represented
        </p>
      </div>
    </section>
  );
}
