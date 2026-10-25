"use client";

import { useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { registerCanvas } from "@/lib/canvasCapture";
import { StudioScene } from "./StudioScene";
import { StageLoading } from "@/components/studio/StageLoading";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function ContextWatcher({
  onLost,
  onRestored,
}: {
  onLost: () => void;
  onRestored: () => void;
}) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, [gl, onLost, onRestored]);
  return null;
}

export default function SurfboardCanvas() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setSupported(supportsWebGL());
  }, []);

  const handleCreated = useCallback(({ gl }: { gl: THREE.WebGLRenderer }) => {
    registerCanvas(gl.domElement);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.98;
    gl.outputColorSpace = THREE.SRGBColorSpace;
  }, []);

  const handleLost = useCallback(() => setContextLost(true), []);
  const handleRestored = useCallback(() => {
    setContextLost(false);
    setRetryKey((key) => key + 1);
  }, []);

  if (supported === false) {
    return (
      <div className="absolute inset-0 z-10 grid place-items-center px-6">
        <div className="max-w-[340px] rounded-[24px] border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] p-6 text-center backdrop-blur">
          <div className="mx-auto grid size-11 place-items-center rounded-full bg-[var(--surface-raised)]">
            <AlertTriangle className="size-5 text-[var(--text-secondary)]" />
          </div>
          <p className="mt-4 font-display text-2xl">The 3D studio needs WebGL.</p>
          <p className="mt-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
            Your browser has WebGL disabled. You can still explore every board, timber and fin
            combination from the configurator.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      {supported === null ? <StageLoading /> : null}
      <Canvas
        key={retryKey}
        shadows="percentage"
        dpr={[1, 1.75]}
        camera={{ position: [1.9, 0.45, 4.5], fov: 32, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
        }}
        onCreated={handleCreated}
        className="!absolute inset-0"
      >
        <ContextWatcher onLost={handleLost} onRestored={handleRestored} />
        <StudioScene />
      </Canvas>
      {contextLost && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-[color-mix(in_srgb,var(--stage-via)_78%,transparent)] px-6 backdrop-blur-sm">
          <div className="max-w-[360px] rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-soft)]">
            <p className="font-display text-2xl">The 3D view paused.</p>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
              Your browser released the graphics context. Your configuration is safe.
            </p>
            <button
              type="button"
              onClick={() => {
                setContextLost(false);
                setRetryKey((key) => key + 1);
              }}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[var(--text)] px-5 text-[12px] font-medium text-[var(--bg)]"
            >
              <RotateCcw className="size-3.5" />
              Restore the view
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
