"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Download, Film, Image as ImageIcon, Waves, type LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useUiStore } from "@/stores/ui-store";
import { useStudioStore } from "@/stores/studio-store";
import { useStudioActions } from "@/hooks/useStudioActions";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { downloadBlob } from "@/lib/canvasCapture";
import { canRecordClip, recordStageClip, supportsMp4 } from "@/lib/videoCapture";
import { springSoft } from "@/lib/motion";
import { seaAudioStream, startSea, stopSea } from "@/lib/seaSound";
import { CINEMATIC_MS, startCinematic, stopCinematic } from "@/features/surfboard/three/cinematic";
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
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={springSoft}
      className={cn(
        "group relative flex flex-col justify-between gap-8 overflow-hidden rounded-[20px] bg-[var(--surface-raised)] p-5 text-left shadow-[0_1px_0_rgba(15,20,22,0.04),0_18px_40px_-28px_rgba(15,20,22,0.35)] transition-shadow duration-300",
        disabled
          ? "cursor-not-allowed opacity-55"
          : "hover:shadow-[0_1px_0_rgba(15,20,22,0.04),0_24px_50px_-26px_rgba(15,20,22,0.45)]",
      )}
    >
      <div className="flex items-start justify-between">
        <span className="grid size-11 place-items-center rounded-full bg-[var(--text)] text-[var(--bg)]">
          <Icon className="size-[18px]" strokeWidth={1.8} />
        </span>
        <span
          className={cn(
            "grid size-8 place-items-center rounded-full border border-[var(--line)] text-[var(--text-secondary)] transition-colors",
            !disabled && "group-hover:border-[var(--text)] group-hover:text-[var(--text)]",
          )}
        >
          <Download className="size-3.5" />
        </span>
      </div>
      <div>
        <span className="block text-[15px] font-medium leading-tight">{label}</span>
        <span className="mt-1 block text-[11px] leading-tight text-[var(--text-muted)]">
          {meta}
        </span>
      </div>
      {progress !== undefined && (
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[3px] bg-[color-mix(in_srgb,var(--text)_8%,transparent)]"
        >
          <span
            className="block h-full origin-left bg-[var(--text)] transition-transform duration-200"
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
  const setCinematic = useUiStore((state) => state.setCinematic);
  const image = useUiStore((state) => state.snapshotImage);
  const pushToast = useUiStore((state) => state.pushToast);
  const config = useStudioStore((state) => state.config);
  const autoRotate = useStudioStore((state) => state.autoRotate);
  const toggleAutoRotate = useStudioStore((state) => state.toggleAutoRotate);
  const { downloadSnapshot } = useStudioActions();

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

  // The dialog steps away so the journey plays on the stage while it is recorded.
  const exportJourney = useCallback(async () => {
    if (recording) return;
    if (!canRecordClip()) {
      pushToast({
        title: "Video export unavailable",
        description: "This browser cannot record the 3D view.",
        tone: "error",
      });
      return;
    }

    setRecording(true);
    setProgress(0);
    setOpen(false);
    startCinematic(false);
    startSea();
    setCinematic("playing");

    try {
      const clip = await recordStageClip({
        word: caption,
        durationMs: CINEMATIC_MS,
        onProgress: setProgress,
        audio: seaAudioStream(),
      });
      downloadBlob(
        clip.blob,
        `tree-to-sea-journey-${config.board}-${formatDateStamp()}.${clip.extension}`,
      );
      pushToast({ title: "Journey exported", description: "The full sea film.", tone: "success" });
    } catch {
      pushToast({
        title: "Export failed",
        description: "The journey could not be recorded. Try again in a moment.",
        tone: "error",
      });
    } finally {
      stopCinematic();
      stopSea();
      setCinematic("done");
      setRecording(false);
      setProgress(0);
    }
  }, [recording, caption, config.board, pushToast, setOpen, setCinematic]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent from="top" className="max-w-[640px]">
        <DialogTitle className="sr-only">Export</DialogTitle>
        <DialogDescription className="sr-only">
          Export an image or a video of this board.
        </DialogDescription>

        <div className="grid gap-3 px-5 pb-5 pt-14 sm:grid-cols-3 sm:px-6 sm:pb-6">
          <ExportOption
            icon={ImageIcon}
            label="Still image"
            meta="PNG · full size"
            disabled={!image || recording}
            onClick={() => image && downloadSnapshot(image)}
          />
          <ExportOption
            icon={Film}
            label={recording ? "Recording…" : "Turntable video"}
            meta={
              recording
                ? `${(progress * CLIP_SECONDS).toFixed(1)}s of ${CLIP_SECONDS}s`
                : `${supportsMp4() ? "MP4" : "WebM"} · 1920 px · ${CLIP_SECONDS}s`
            }
            progress={recording ? progress : undefined}
            disabled={recording}
            onClick={exportVideo}
          />
          <ExportOption
            icon={Waves}
            label="Sea journey"
            meta={`Full film · ${CINEMATIC_MS / 1000}s`}
            disabled={recording}
            onClick={exportJourney}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
