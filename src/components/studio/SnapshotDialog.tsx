"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Copy, Download, Film, Image as ImageIcon, type LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useUiStore } from "@/stores/ui-store";
import { useStudioStore } from "@/stores/studio-store";
import { useStudioActions } from "@/hooks/useStudioActions";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { downloadBlob } from "@/lib/canvasCapture";
import { canRecordClip, recordStageClip, supportsMp4 } from "@/lib/videoCapture";
import { springSoft } from "@/lib/motion";
import { cn, formatDateStamp } from "@/lib/utils";

const CLIP_SECONDS = 6;

function ExportOption({
  icon: Icon,
  label,
  meta,
  onClick,
  disabled,
  progress,
}: {
  icon: LucideIcon;
  label: string;
  meta: string;
  onClick: () => void;
  disabled?: boolean;
  progress?: number;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={springSoft}
      className={cn(
        "relative flex items-center gap-3 overflow-hidden rounded-[16px] border px-4 py-3 text-left transition-colors",
        disabled
          ? "cursor-not-allowed border-[var(--line)] opacity-60"
          : "border-[var(--line)] hover:border-[var(--line-strong)] hover:bg-[color-mix(in_srgb,var(--text)_3%,transparent)]",
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--text)_6%,transparent)]">
        <Icon className="size-4" strokeWidth={1.7} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium leading-tight">{label}</span>
        <span className="mt-0.5 block text-[10px] leading-tight text-[var(--text-muted)]">
          {meta}
        </span>
      </span>
      <Download className="size-3.5 shrink-0 text-[var(--text-muted)]" />
      {progress !== undefined && (
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[2px] bg-[color-mix(in_srgb,var(--text)_8%,transparent)]"
        >
          <span
            className="block h-full origin-left bg-[var(--text)]"
            style={{ transform: `scaleX(${progress})` }}
          />
        </span>
      )}
    </motion.button>
  );
}

export function SnapshotDialog() {
  const open = useUiStore((state) => state.snapshotOpen);
  const setOpen = useUiStore((state) => state.setSnapshotOpen);
  const image = useUiStore((state) => state.snapshotImage);
  const pushToast = useUiStore((state) => state.pushToast);
  const config = useStudioStore((state) => state.config);
  const autoRotate = useStudioStore((state) => state.autoRotate);
  const toggleAutoRotate = useStudioStore((state) => state.toggleAutoRotate);
  const { copyConfiguration, downloadSnapshot } = useStudioActions();

  const [recording, setRecording] = useState(false);
  const [progress, setProgress] = useState(0);

  const caption = useMemo(
    () => BOARD_PRESETS[config.board].shortName.toUpperCase(),
    [config.board],
  );

  const exportVideo = useCallback(async () => {
    if (recording) return;
    if (!canRecordClip()) {
      pushToast({
        title: "Video export unavailable",
        description: "This browser cannot record the 3D view.",
        tone: "error",
      });
      return;
    }

    // A slow turn gives the clip something to show; the setting is restored after.
    const wasRotating = autoRotate;
    if (!wasRotating) toggleAutoRotate();
    setRecording(true);
    setProgress(0);

    try {
      const clip = await recordStageClip({
        word: caption,
        durationMs: CLIP_SECONDS * 1000,
        onProgress: setProgress,
      });
      downloadBlob(clip.blob, `tree-to-sea-${config.board}-${formatDateStamp()}.${clip.extension}`);
      pushToast(
        clip.extension === "mp4"
          ? { title: "MP4 exported", description: "Six seconds of your concept.", tone: "success" }
          : {
              title: "Saved as WebM",
              description: "MP4 encoding is unavailable here — WebM plays everywhere.",
              tone: "info",
            },
      );
    } catch {
      pushToast({
        title: "Export failed",
        description: "The 3D view could not be recorded. Try again in a moment.",
        tone: "error",
      });
    } finally {
      if (!wasRotating) toggleAutoRotate();
      setRecording(false);
      setProgress(0);
    }
  }, [recording, autoRotate, toggleAutoRotate, caption, config.board, pushToast]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-[640px]">
        <div className="px-6 pt-7 sm:px-8">
          <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Export
          </span>
          <DialogTitle className="mt-2 text-[26px]">Take it with you.</DialogTitle>
          <DialogDescription className="mt-1.5">
            A still or a six-second turn, rendered here in your browser.
          </DialogDescription>
        </div>

        <div className="px-6 pb-6 pt-5 sm:px-8">
          <div className="overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface-raised)]">
            {image ? (
              <img
                src={image}
                alt="Preview of the concept image with its configuration footer"
                className="block max-h-[44svh] w-full object-contain"
              />
            ) : (
              <div className="grid h-[240px] place-items-center text-[11px] text-[var(--text-muted)]">
                Preparing the preview…
              </div>
            )}
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <ExportOption
              icon={ImageIcon}
              label="Image"
              meta="PNG · full size"
              disabled={!image || recording}
              onClick={() => image && downloadSnapshot(image)}
            />
            <ExportOption
              icon={Film}
              label={recording ? "Recording" : "Video"}
              meta={
                recording
                  ? `${(progress * CLIP_SECONDS).toFixed(1)}s of ${CLIP_SECONDS}s`
                  : `${supportsMp4() ? "MP4" : "WebM"} · 1920 px · ${CLIP_SECONDS}s`
              }
              progress={recording ? progress : undefined}
              disabled={recording}
              onClick={exportVideo}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <button
              type="button"
              onClick={copyConfiguration}
              className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              <Copy className="size-3" />
              Copy configuration
            </button>
            <p className="text-[9px] leading-relaxed text-[var(--text-muted)]">
              Independent concept · generated locally
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
