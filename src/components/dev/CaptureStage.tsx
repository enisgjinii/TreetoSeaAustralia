"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { parseConfigSearchParams } from "@/lib/config";
import { useStudioStore } from "@/stores/studio-store";

const SurfboardCanvas = dynamic(
  () => import("@/features/surfboard/three/SurfboardCanvas"),
  { ssr: false },
);

export function CaptureStage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    useStudioStore.getState().hydrate(parseConfigSearchParams(params));
    setReady(true);
  }, []);

  return (
    <div className="stage-surface relative h-dvh w-full overflow-hidden">
      {ready && <SurfboardCanvas />}
    </div>
  );
}
