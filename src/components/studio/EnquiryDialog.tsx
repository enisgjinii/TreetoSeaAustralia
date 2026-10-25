"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useUiStore } from "@/stores/ui-store";
import { useStudioStore } from "@/stores/studio-store";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { FIN_SETUPS } from "@/features/surfboard/presets/fins";
import { SURFACE_FINISHES } from "@/features/surfboard/presets/finishes";
import { formatConfiguration } from "@/lib/config";
import { copyText, formatFeetInches } from "@/lib/utils";

function Divider() {
  return (
    <div aria-hidden className="pl-4">
      <div className="h-px bg-[var(--line)]" />
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-h-[50px] items-center px-4 transition-colors focus-within:bg-[color-mix(in_srgb,var(--text)_3%,transparent)]">
      <span className="w-[62px] shrink-0 text-[12px] text-[var(--text-muted)]">{label}</span>
      {children}
    </label>
  );
}

export function EnquiryDialog() {
  const open = useUiStore((state) => state.enquiryOpen);
  const setOpen = useUiStore((state) => state.setEnquiryOpen);
  const pushToast = useUiStore((state) => state.pushToast);
  const config = useStudioStore((state) => state.config);
  const view = useStudioStore((state) => state.view);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const preset = BOARD_PRESETS[config.board];
  const recipient = process.env.NEXT_PUBLIC_ENQUIRY_EMAIL ?? "";

  const summary = [
    `${preset.name}`,
    formatFeetInches(config.lengthIn),
    TIMBER_PRESETS[config.timber].shortName,
    SURFACE_FINISHES[config.surface].name,
    FIN_SETUPS[config.fins].name,
  ].join(" · ");

  const body = useMemo(() => {
    return [
      `Name: ${name || "—"}`,
      `Email: ${email || "—"}`,
      "",
      message || "I'd like to talk about this concept.",
      "",
      "—",
      formatConfiguration(config, view),
      "",
      "This enquiry was prepared from an independent concept demonstration by ANEN Builds.",
    ].join("\n");
  }, [name, email, message, config, view]);

  const subject = `Concept enquiry — ${preset.name} · ${formatFeetInches(config.lengthIn)}`;
  const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const copyEnquiry = async () => {
    const ok = await copyText(`${subject}\n\n${body}`);
    pushToast(
      ok
        ? { title: "Enquiry copied", description: "Paste it into your email app.", tone: "success" }
        : {
            title: "Copy unavailable",
            description: "Your browser blocked clipboard access.",
            tone: "error",
          },
    );
  };

  const input =
    "min-w-0 flex-1 bg-transparent text-right text-[13px] text-[var(--text)] outline-none placeholder:text-[var(--text-muted)]";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-[560px]">
        <div className="max-h-[calc(100svh-2rem)] overflow-y-auto">
          <div className="px-7 pb-6 pr-16 pt-7">
            <DialogTitle>Take this concept further.</DialogTitle>
            <DialogDescription className="mt-2 tabular-nums">{summary}</DialogDescription>
          </div>

          <div className="px-7">
            <div className="overflow-hidden rounded-[14px] bg-[var(--surface-raised)]">
              <Row label="Name">
                <input
                  className={input}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Optional"
                  autoComplete="name"
                />
              </Row>
              <Divider />
              <Row label="Email">
                <input
                  className={input}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  autoComplete="email"
                />
              </Row>
              <Divider />
              <div className="px-4 pb-3.5 pt-3 transition-colors focus-within:bg-[color-mix(in_srgb,var(--text)_3%,transparent)]">
                <span className="text-[12px] text-[var(--text-muted)]">Note</span>
                <textarea
                  className="mt-1 w-full resize-none bg-transparent text-[13px] leading-relaxed text-[var(--text)] outline-none placeholder:text-[var(--text-muted)]"
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="What would you like to explore?"
                />
              </div>
            </div>
          </div>

          <div className="px-7 pb-7 pt-5">
            <div className="flex items-center gap-4">
              <Button asChild size="lg" className="flex-1 justify-between">
                <a href={mailto}>
                  Open email draft
                  <ArrowUpRight className="size-4" />
                </a>
              </Button>
              <button
                type="button"
                onClick={copyEnquiry}
                className="shrink-0 text-[12px] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
              >
                Copy
              </button>
            </div>
            <p className="mt-4 text-[9px] leading-relaxed text-[var(--text-muted)]">
              {recipient
                ? `Demo only — the draft is addressed to ${recipient}. Nothing is sent until you send it.`
                : "Demo only — no recipient is configured and nothing is sent. Your configuration is carried into the draft."}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
