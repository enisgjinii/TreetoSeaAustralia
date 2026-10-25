import { ArrowUp } from "lucide-react";

const LINKS = [
  { href: "#studio", label: "The studio" },
  { href: "#craft", label: "The craft" },
  { href: "#collection", label: "The collection" },
  { href: "#about", label: "About this concept" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--bg)]">
      <div className="mx-auto w-full max-w-[1480px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full border border-[var(--line-strong)]">
                <svg viewBox="0 0 24 24" fill="none" className="size-[18px]" aria-hidden>
                  <path
                    d="M12 20V9.5M12 13.5c0-2.6-2.2-4.6-4.8-4.6M12 11.4c0-2.9 2.4-5.2 5.3-5.2"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M7 20h10"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.28em]">TREE TO SEA</p>
                <p className="mt-1 text-[8px] uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  The Studio · Independent concept
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-[36ch] text-[10px] leading-[1.75] text-[var(--text-secondary)]">
              An interactive concept exploring handcrafted wooden surfboards through shape, timber
              and light. Built by ANEN Builds.
            </p>
          </div>

          <div>
            <p className="text-[8px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-[10px] text-[var(--text-secondary)] transition hover:text-[var(--text)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[8px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Concept notes
            </p>
            <p className="mt-4 text-[10px] leading-[1.75] text-[var(--text-secondary)]">
              Not an official Tree to Sea product or website. No prices or availability are
              represented. Reference mesh: Ventana Boneyard Treefish 6&apos;6&quot;, supplied for
              this concept — not a Tree to Sea asset.
            </p>
            <a
              href="#top"
              className="mt-5 inline-flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.16em] text-[var(--text)] transition hover:gap-2.5"
            >
              Back to top
              <ArrowUp className="size-3" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[var(--line)] pt-5 text-[8px] uppercase tracking-[0.14em] text-[var(--text-muted)] sm:flex-row">
          <p>© 2026 ANEN Builds · Concept demonstration</p>
          <p>Shaped in the browser · Not a manufacturing specification</p>
        </div>
      </div>
    </footer>
  );
}
