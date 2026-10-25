"use client";

import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUiStore } from "@/stores/ui-store";
import { useStudioActions } from "@/hooks/useStudioActions";

export function SnapshotDialog() {
  const open = useUiStore((state) => state.snapshotOpen);
  const setOpen = useUiStore((state) => state.setSnapshotOpen);
  const image = useUiStore((state) => state.snapshotImage);
  const { copyConfiguration, downloadSnapshot } = useStudioActions();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-[760px]">
        <div className="border-b border-[var(--line)] px-6 pb-4 pt-7 sm:px-8">
          <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Product snapshot
          </span>
          <DialogTitle className="mt-2">A concept image, ready to keep.</DialogTitle>
          <DialogDescription className="mt-2">
            Captured from the live 3D view, with the configuration and concept disclaimer included.
          </DialogDescription>
        </div>
        <div className="px-6 py-5 sm:px-8">
          <div className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface-raised)]">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt="Snapshot of the configured surfboard concept with a summary footer"
                className="max-h-[54svh] w-full object-contain"
              />
            ) : (
              <div className="grid h-[280px] place-items-center text-[11px] text-[var(--text-muted)]">
                Preparing the image…
              </div>
            )}
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button
              variant="ocean"
              size="md"
              className="flex-1"
              disabled={!image}
              onClick={() => image && downloadSnapshot(image)}
            >
              <Download className="size-4" />
              Download PNG
            </Button>
            <Button variant="outline" size="md" onClick={copyConfiguration}>
              <Copy className="size-3.5" />
              Copy configuration
            </Button>
            <Button variant="ghost" size="md" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
          <p className="mt-3 text-[9px] leading-relaxed text-[var(--text-muted)]">
            The image is generated locally in your browser. It is an illustrative concept, not an
            official product photograph or specification.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
