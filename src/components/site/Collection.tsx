"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SectionLabel } from "@/components/site/SectionLabel";
import { BOARD_LIST } from "@/features/surfboard/presets/boards";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { formatFeetInches, scrollToId } from "@/lib/utils";

const CARDS = [
  {
    id: "fish" as const,
    index: "01",
    image: "/images/board-fish.jpg",
    meta: "6'6\" · Twin · Swallow tail",
    note: "Short, wide and alive underfoot. The outline is compact, with a deep swallow and a low rocker.",
  },
  {
    id: "splinter" as const,
    index: "02",
    image: "/images/board-splinter.jpg",
    meta: "7'2\" · Thruster · Round pin",
    note: "A longer, narrower line with the wide point forward and rails that taper into a rounded pin.",
  },
  {
    id: "gun" as const,
    index: "03",
    image: "/images/board-gun.jpg",
    meta: "8'6\" · Thruster · Pin tail",
    note: "Length and quiet confidence. A drawn-out outline for glide, drive and commitment.",
  },
];

export function Collection() {
  const setBoard = useStudioStore((state) => state.setBoard);
  const setSheetExpanded = useUiStore((state) => state.setSheetExpanded);

  const explore = (id: (typeof CARDS)[number]["id"]) => {
    setBoard(id);
    setSheetExpanded(false);
    scrollToId("studio");
  };

  return (
    <section
      id="collection"
      aria-labelledby="collection-title"
      className="scroll-mt-24 border-t border-[var(--line)] bg-[color-mix(in_srgb,var(--surface-raised)_54%,var(--bg))]"
    >
      <div className="mx-auto w-full max-w-[1480px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <SectionLabel index="03">The collection</SectionLabel>
            <h2
              id="collection-title"
              className="mt-6 max-w-[18ch] font-display text-[clamp(2.9rem,5vw,5rem)] leading-[0.94] tracking-[-0.035em]"
            >
              Three shapes. One material language.
            </h2>
          </div>
          <p className="max-w-[34ch] text-[12px] leading-[1.8] text-[var(--text-secondary)] lg:pb-2">
            Three concept studies, each exploring a different relationship between length, width and
            tail. Open any board in the studio to change its timber, fins and finish.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {CARDS.map((card) => {
            const board = BOARD_LIST.find((item) => item.id === card.id);
            if (!board) return null;
            return (
              <article key={card.id} className="group">
                <button
                  type="button"
                  onClick={() => explore(card.id)}
                  className="block w-full text-left"
                  aria-label={`Open ${board.name} in the studio`}
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] border border-[var(--line)] bg-[linear-gradient(155deg,var(--stage-from),var(--stage-to))]">
                    <Image
                      src={card.image}
                      alt={`${board.name} concept study in timber`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-[1.1s] group-hover:scale-[1.035]"
                    />
                    <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/20 px-2.5 py-1 text-[8px] font-medium uppercase tracking-[0.16em] text-white/85 backdrop-blur-md">
                      Concept
                    </span>
                    <span className="absolute right-3 top-3 text-[9px] tabular-nums tracking-[0.16em] text-white/60">
                      {card.index}
                    </span>
                    <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full border border-white/20 bg-black/20 text-white/85 backdrop-blur-md transition duration-500 group-hover:bg-[var(--ocean)] group-hover:text-white">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-[30px] leading-none tracking-[-0.02em]">
                        {board.name}
                      </h3>
                      <p className="mt-2 text-[9px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        {card.meta}
                      </p>
                    </div>
                    <span className="mt-1 text-[9px] tabular-nums tracking-[0.14em] text-[var(--text-muted)]">
                      {formatFeetInches(board.defaultLengthIn)}
                    </span>
                  </div>
                  <p className="mt-3 max-w-[38ch] text-[11px] leading-[1.7] text-[var(--text-secondary)]">
                    {card.note}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.16em] text-[var(--ocean)]">
                    Open in studio
                    <ArrowUpRight className="size-3" />
                  </span>
                </button>
              </article>
            );
          })}
        </div>

        <p className="mt-10 max-w-[70ch] text-[9px] leading-[1.7] text-[var(--text-muted)]">
          Concept studies only. Shapes, dimensions and finishes are illustrative and do not
          represent a Tree to Sea product range, specification, price or availability.
        </p>
      </div>
    </section>
  );
}
