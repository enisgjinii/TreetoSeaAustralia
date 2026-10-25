"use client";

import { useCallback } from "react";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { formatConfiguration } from "@/lib/config";
import { composeSnapshot } from "@/lib/canvasCapture";
import { copyText, formatDateStamp } from "@/lib/utils";

export function useStudioActions() {
  const config = useStudioStore((state) => state.config);
  const view = useStudioStore((state) => state.view);
  const setSnapshotImage = useUiStore((state) => state.setSnapshotImage);
  const setSnapshotOpen = useUiStore((state) => state.setSnapshotOpen);
  const pushToast = useUiStore((state) => state.pushToast);

  const copyConfiguration = useCallback(async () => {
    const ok = await copyText(formatConfiguration(config, view));
    pushToast(
      ok
        ? {
            title: "Configuration copied",
            description: "Paste it into an email or a note.",
            tone: "success",
          }
        : {
            title: "Copy unavailable",
            description: "Your browser blocked clipboard access.",
            tone: "error",
          },
    );
    return ok;
  }, [config, view, pushToast]);

  const takeSnapshot = useCallback(async () => {
    const image = composeSnapshot(BOARD_PRESETS[config.board].shortName);
    if (!image) {
      pushToast({
        title: "Export unavailable",
        description: "The 3D view is still settling. Try again in a moment.",
        tone: "error",
      });
      return;
    }
    setSnapshotImage(image);
    setSnapshotOpen(true);
  }, [config.board, setSnapshotImage, setSnapshotOpen, pushToast]);

  const downloadSnapshot = useCallback(
    (image: string) => {
      const link = document.createElement("a");
      link.href = image;
      link.download = `tree-to-sea-concept-${config.board}-${formatDateStamp()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    [config.board],
  );

  return { copyConfiguration, takeSnapshot, downloadSnapshot };
}
