import { ArrowUpRight } from "lucide-react";
import { SectionLabel } from "@/components/site/SectionLabel";

const FACTS = [
  ["Independent", "A self-initiated concept study by ANEN Builds."],
  ["3D / WebGL", "Real-time shapes, materials and lighting."],
  ["No pricing", "No prices, lead times or availability."],
  ["Illustrative", "Not a manufacturing specification."],
];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-24 border-t border-[var(--line)]"
    >
      <div className="mx-auto w-full max-w-[1480px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <div>
            <SectionLabel index="04">About this concept</SectionLabel>
            <h2
              id="about-title"
              className="mt-6 max-w-[12ch] font-display text-[clamp(2.9rem,4.6vw,4.6rem)] leading-[0.94] tracking-[-0.035em]"
            >
              A concept, not a catalogue.
            </h2>
            <p className="mt-6 max-w-[36ch] text-[12px] leading-[1.8] text-[var(--text-secondary)]">
              Built to explore how a wooden surfboard can be experienced online — through shape,
              material and light rather than a static product grid.
            </p>
          </div>

          <div className="space-y-5 text-[12px] leading-[1.85] text-[var(--text-secondary)] sm:text-[13px]">
            <p>
              This is an independent interactive design study by{" "}
              <strong className="font-medium text-[var(--text)]">ANEN Builds</strong>. It is not an
              official Tree to Sea Australia website, product catalogue or sales channel, and it is
              not affiliated with or endorsed by Tree to Sea unless explicitly stated in a separate
              agreement.
            </p>
            <p>
              The Traditional Fish body is based on a supplied reference mesh — the Ventana Boneyard
              Treefish 6&apos;6&quot; — re-materialed with the studio&apos;s procedural timber. The
              Splinter and Indo Gun are generated procedural forms. All three are illustrative
              shapes, not manufacturing data, client CAD or a representation of a Tree to Sea
              product.
            </p>
            <p>
              No prices, lead times, availability or performance claims are represented. Fin
              configurations, dimensions and finishes are concept options only. Any enquiry opened
              from this site is a local draft in your own email application; nothing is submitted
              automatically.
            </p>

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              {FACTS.map(([title, body]) => (
                <div
                  key={title}
                  className="rounded-[14px] border border-[var(--line)] bg-[var(--surface)] p-4"
                >
                  <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-[var(--timber)]">
                    {title}
                  </p>
                  <p className="mt-2 text-[10px] leading-[1.65] text-[var(--text-secondary)]">
                    {body}
                  </p>
                </div>
              ))}
            </div>

            <a
              href="#studio"
              className="inline-flex items-center gap-1.5 pt-1 text-[9px] font-medium uppercase tracking-[0.16em] text-[var(--ocean)] transition hover:gap-2.5"
            >
              Return to the studio
              <ArrowUpRight className="size-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
