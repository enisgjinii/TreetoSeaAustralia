"use client";

import { useCallback } from "react";
import { useStudioStore } from "@/stores/studio-store";
import { useUiStore } from "@/stores/ui-store";
import { getBoardDimensions } from "@/features/surfboard/presets/boards";
import { BOARD_PRESETS } from "@/features/surfboard/presets/boards";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { FIN_SETUPS } from "@/features/surfboard/presets/fins";
import { SURFACE_FINISHES } from "@/features/surfboard/presets/finishes";
import {
  formatConfiguration,
  getComparisonLabel,
} from "@/lib/config";
import { composeSnapshot } from "@/lib/canvasCapture";
import { copyText, formatDateStamp, formatFeetInches } from "@/lib/utils";

export function useStudioActions() {
  const config = useStudioStore((state) => state.config);
  const view = useStudioStore((state) => state.view);
  const compare = useStudioStore((state) => state.compare);
  const setSnapshotImage = useUiStore((state) => state.setSnapshotImage);
  const setSnapshotOpen = useUiStore((state) => state.setSnapshotOpen);
  const pushToast = useUiStore((state) => state.pushToast);

  const copyConfiguration = useCallback(async () => {
    const ok = await copyText(formatConfiguration(config, view));
    pushToast(
      ok
        ? { title: "Configuration copied", description: "Paste it into an email or a note.", tone: "success" }
        : { title: "Copy unavailable", description: "Your browser blocked clipboard access.", tone: "error" },
    );
    return ok;
  }, [config, view, pushToast]);

  const takeSnapshot = useCallback(async () => {
    const preset = BOARD_PRESETS[config.board];
    const dims = getBoardDimensions(config.board, config.lengthIn);
    const image = composeSnapshot({
      board: `${preset.name} — concept study`,
      dimensions: `${formatFeetInches(config.lengthIn)} · ${dims.widthIn.toFixed(1)}" wide · ${dims.thicknessIn.toFixed(1)}" thick`,
      timber: TIMBER_PRESETS[config.timber].name,
      fins: FIN_SETUPS[config.fins].name,
      surface: SURFACE_FINISHES[config.surface].name,
      compare: getComparisonLabel(config, compare),
    });
    if (!image) {
      pushToast({
        title: "Snapshot unavailable",
        description: "The 3D view is still settling. Try again in a moment.",
        tone: "error",
      });
      return;
    }
    setSnapshotImage(image);
    setSnapshotOpen(true);
    pushToast({ title: "Snapshot captured", description: "A concept image, ready to download.", tone: "success" });
  }, [config, compare, setSnapshotImage, setSnapshotOpen, pushToast]);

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
