"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUiStore } from "@/stores/ui-store";
import { useStudioStore } from "@/stores/studio-store";
import { BOARD_PRESETS, getBoardDimensions } from "@/features/surfboard/presets/boards";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { FIN_SETUPS } from "@/features/surfboard/presets/fins";
import { SURFACE_FINISHES } from "@/features/surfboard/presets/finishes";
import { formatConfiguration } from "@/lib/config";
import { copyText, formatFeetInches } from "@/lib/utils";

const inputClass =
  "h-11 w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 text-[12px] text-[var(--text)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--focus)] focus:bg-[var(--surface)]";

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
  const dims = getBoardDimensions(config.board, config.lengthIn);
  const recipient = process.env.NEXT_PUBLIC_ENQUIRY_EMAIL ?? "";

  const body = useMemo(() => {
    const intro = [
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
    return intro;
  }, [name, email, message, config, view]);

  const subject = `Concept enquiry — ${preset.name} · ${formatFeetInches(config.lengthIn)}`;
  const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const copyEnquiry = async () => {
    const ok = await copyText(`${subject}\n\n${body}`);
    pushToast(
      ok
        ? { title: "Enquiry copied", description: "Paste it into your email app.", tone: "success" }
        : { title: "Copy unavailable", description: "Your browser blocked clipboard access.", tone: "error" },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-[640px]">
        <div className="max-h-[calc(100svh-2rem)] overflow-y-auto">
          <div className="border-b border-[var(--line)] px-6 pb-5 pt-7 sm:px-8">
            <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
              The Studio · Concept enquiry
            </span>
            <DialogTitle className="mt-2">Take this concept further.</DialogTitle>
            <DialogDescription className="mt-2 max-w-[46ch]">
              Review the configuration, add a note, and open a draft in your own email app. Nothing
              is sent automatically.
            </DialogDescription>
          </div>

          <div className="space-y-5 px-6 py-5 sm:px-8">
            <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface-raised)] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-[26px] leading-none tracking-[-0.02em]">{preset.name}</p>
                  <p className="mt-1.5 text-[10px] tabular-nums text-[var(--text-muted)]">
                    {formatFeetInches(config.lengthIn)} · {dims.widthIn.toFixed(1)}" wide · {dims.thicknessIn.toFixed(1)}" thick
                  </p>
                </div>
                <span className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[8px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Concept
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-3 text-[10px]">
                <div>
                  <dt className="text-[8px] uppercase tracking-[0.14em] text-[var(--text-muted)]">Timber</dt>
                  <dd className="mt-1 font-medium">{TIMBER_PRESETS[config.timber].name}</dd>
                </div>
                <div>
                  <dt className="text-[8px] uppercase tracking-[0.14em] text-[var(--text-muted)]">Fins</dt>
                  <dd className="mt-1 font-medium">{FIN_SETUPS[config.fins].name}</dd>
                </div>
                <div>
                  <dt className="text-[8px] uppercase tracking-[0.14em] text-[var(--text-muted)]">Surface</dt>
                  <dd className="mt-1 font-medium">{SURFACE_FINISHES[config.surface].name}</dd>
                </div>
              </dl>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  Your name
                </span>
                <input
                  className={inputClass}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Name"
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  Email
                </span>
                <input
                  className={inputClass}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  autoComplete="email"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                Note <span className="normal-case tracking-normal text-[var(--text-muted)]">(optional)</span>
              </span>
              <textarea
                className="min-h-[96px] w-full resize-y rounded-[12px] border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 py-3 text-[12px] leading-relaxed text-[var(--text)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--focus)] focus:bg-[var(--surface)]"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="What would you like to explore?"
              />
            </label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild variant="ocean" size="md" className="flex-1 justify-between">
                <a href={mailto}>
                  Open email draft
                  <ArrowUpRight className="size-4" />
                </a>
              </Button>
              <Button variant="outline" size="md" onClick={copyEnquiry} className="justify-center">
                <Copy className="size-3.5" />
                Copy enquiry
              </Button>
            </div>

            <div className="flex gap-2.5 rounded-[12px] bg-[var(--surface-raised)] p-3 text-[9px] leading-[1.6] text-[var(--text-muted)]">
              <Mail className="mt-0.5 size-3.5 shrink-0" />
              <p>
                This is a demonstration, not a live enquiry channel.
                {recipient
                  ? ` The draft is addressed to ${recipient}; no message is sent until you choose to send it.`
                  : " No recipient is configured, so the draft opens without an address. No message is sent automatically."}{" "}
                Please do not treat this concept as an official Tree to Sea product or service.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[9px] text-[var(--text-muted)]">
              <Check className="size-3" />
              Your configuration is carried into the draft.
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
