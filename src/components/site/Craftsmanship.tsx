"use client";

import { SectionLabel } from "@/components/site/SectionLabel";
import { useWoodSwatches } from "@/features/surfboard/materials/useWoodSwatches";
import { TIMBER_LIST, TIMBER_SWATCH_GRADIENTS } from "@/features/surfboard/presets/timbers";

const STEPS = [
  {
    index: "01",
    title: "Read the grain",
    body: "Timber is considered for tone and figure first. The direction of the grain becomes part of the design, not a surface applied afterwards.",
  },
  {
    index: "02",
    title: "Shape the line",
    body: "Outline, rocker and rail are drawn as one continuous gesture — from the nose through the wide point and into the tail.",
  },
  {
    index: "03",
    title: "Finish by hand",
    body: "Oil, satin or gloss. The surface decides how light travels across the board and how the material reads in the hand.",
  },
];

export function Craftsmanship() {
  const swatches = useWoodSwatches();

  return (
    <section
      id="craft"
      aria-labelledby="craft-title"
      className="scroll-mt-24 border-t border-[var(--line)]"
    >
      <div className="mx-auto w-full max-w-[1480px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-20">
          <div>
            <SectionLabel index="02">The craft</SectionLabel>
            <h2
              id="craft-title"
              className="mt-6 max-w-[15ch] font-display text-[clamp(2.9rem,5.2vw,5.4rem)] leading-[0.93] tracking-[-0.035em]"
            >
              Wood, water, <em className="text-[var(--timber)]">and the space between.</em>
            </h2>
            <p className="mt-6 max-w-[50ch] text-[13px] leading-[1.8] text-[var(--text-secondary)] sm:text-sm">
              This studio is a study in how material, shape and surface change the character of a
              wooden surfboard. Every option here is an illustrative concept — a way to explore a
              direction, not a catalogue specification.
            </p>

            <div className="mt-10 grid gap-7 sm:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.index} className="border-t border-[var(--line-strong)] pt-4">
                  <span className="text-[9px] font-medium tabular-nums tracking-[0.16em] text-[var(--timber)]">
                    {step.index}
                  </span>
                  <h3 className="mt-3 font-display text-[22px] leading-none tracking-[-0.01em]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[11px] leading-[1.75] text-[var(--text-secondary)]">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-3 gap-2 rounded-[28px] border border-[var(--line)] bg-[var(--surface-raised)] p-2 shadow-[0_30px_90px_-45px_rgba(20,24,26,0.4)]">
              {TIMBER_LIST.map((timber, index) => (
                <div
                  key={timber.id}
                  className="group relative h-[300px] overflow-hidden rounded-[20px] sm:h-[380px] lg:h-[460px]"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition duration-[1.2s] group-hover:scale-[1.04]"
                    style={{
                      backgroundImage: swatches[timber.id]
                        ? `url(${swatches[timber.id]})`
                        : TIMBER_SWATCH_GRADIENTS[timber.id],
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-white/5" />
                  <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[8px] uppercase tracking-[0.18em] text-white/60">
                        0{index + 1}
                      </p>
                      <p className="mt-1 text-[11px] font-medium leading-tight text-white">
                        {timber.shortName}
                      </p>
                    </div>
                    <span className="mb-0.5 h-px w-4 bg-white/40" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between px-1 text-[9px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              <span>Material studies — generated in the studio</span>
              <span>01 — 03</span>
            </div>

            <div className="absolute -bottom-10 left-4 max-w-[290px] rounded-[18px] border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_94%,transparent)] p-5 shadow-[0_24px_60px_-28px_rgba(20,24,26,0.4)] backdrop-blur sm:left-8">
              <p className="font-display text-[22px] leading-[1.12] tracking-[-0.015em]">
                “Every board begins as a tree. The rest is listening.”
              </p>
              <p className="mt-2.5 text-[8px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Concept note · illustrative copy
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
