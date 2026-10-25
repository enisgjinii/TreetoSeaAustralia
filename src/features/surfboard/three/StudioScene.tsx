"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  ContactShadows,
  Environment,
  Lightformer,
  PerformanceMonitor,
} from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { getComparisonConfig } from "@/lib/config";
import { getBoardDimensions } from "@/features/surfboard/presets/boards";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { useStudioStore } from "@/stores/studio-store";
import { useThemeMode } from "@/hooks/useThemeMode";
import { SurfboardModel } from "./SurfboardModel";
import { CameraRig } from "./CameraRig";

function AdaptiveQuality() {
  const setDpr = useThree((state) => state.setDpr);
  return (
    <PerformanceMonitor
      onDecline={() => setDpr(1)}
      onIncline={() => setDpr(Math.min(2, window.devicePixelRatio || 1))}
      onFallback={() => setDpr(1)}
    />
  );
}

function useShadowTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
      gradient.addColorStop(0, "rgba(20,18,15,0.52)");
      gradient.addColorStop(0.45, "rgba(20,18,15,0.28)");
      gradient.addColorStop(0.78, "rgba(20,18,15,0.08)");
      gradient.addColorStop(1, "rgba(20,18,15,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

export function StudioScene() {
  const config = useStudioStore((state) => state.config);
  const view = useStudioStore((state) => state.view);
  const hotspot = useStudioStore((state) => state.hotspot);
  const compare = useStudioStore((state) => state.compare);
  const autoRotate = useStudioStore((state) => state.autoRotate);
  const detailsVisible = useStudioStore((state) => state.detailsVisible);
  const { theme } = useThemeMode();
  const shadowTexture = useShadowTexture();

  const dims = getBoardDimensions(config.board, config.lengthIn);
  const compareConfig = getComparisonConfig(config, compare);
  const compareDims = getBoardDimensions(compareConfig.board, compareConfig.lengthIn);
  const enabled = compare.enabled;
  const span = enabled
    ? (dims.widthM + compareDims.widthM) / 2 + 0.22 + Math.max(dims.widthM, compareDims.widthM)
    : dims.widthM;
  const maxLength = enabled ? Math.max(dims.lengthM, compareDims.lengthM) : dims.lengthM;
  const offset = enabled ? (dims.widthM + compareDims.widthM) / 4 + 0.11 : 0;
  const shadowColor = theme === "dark" ? "#050606" : "#4a4033";

  return (
    <>
      <AdaptiveQuality />
      <CameraRig
        view={view}
        hotspot={hotspot}
        length={maxLength}
        compare={enabled}
        compareSpan={span}
      />
      <ambientLight intensity={0.3} />
      <hemisphereLight args={["#fff8ec", "#5c5347", 0.3]} />
      <directionalLight
        position={[-3.2, 5.4, 4.2]}
        intensity={1.9}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <directionalLight position={[3.8, 1.8, 3]} intensity={0.55} color="#dfeef2" />
      <directionalLight position={[0.4, 2.4, -4.6]} intensity={1.2} color="#ffe9cf" />

      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#1a1e20"]} />
        <Lightformer form="rect" intensity={4.5} position={[0, 4, 3]} scale={[7, 4, 1]} color="#fff7e9" />
        <Lightformer form="rect" intensity={2.2} position={[-4, 0.5, 2]} scale={[3, 7, 1]} color="#dcecf0" />
        <Lightformer form="rect" intensity={3} position={[4, 0, -1]} scale={[3, 7, 1]} color="#f4ddc4" />
        <Lightformer form="ring" intensity={1.4} position={[0, -3, 2]} scale={3} color="#ffffff" />
      </Environment>

      <group>
        <SurfboardModel
          config={config}
          position={enabled ? [-offset, 0, 0] : [0, 0, 0]}
          autoRotate={autoRotate}
          showHotspots={detailsVisible && !enabled}
          interactive={!enabled}
        />
        {enabled && (
          <SurfboardModel
            config={compareConfig}
            position={[offset, 0, 0]}
            autoRotate={false}
            showHotspots={false}
            interactive={false}
          />
        )}
      </group>

      <group position={[0, -maxLength / 2 - 0.004, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} scale={[maxLength * 1.15, span * 1.4, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={shadowTexture}
            transparent
            depthWrite={false}
            opacity={theme === "dark" ? 0.55 : 0.7}
          />
        </mesh>
      </group>

      <ContactShadows
        position={[0, -maxLength / 2 - 0.002, 0]}
        opacity={theme === "dark" ? 0.45 : 0.38}
        scale={maxLength * 1.15}
        blur={2.8}
        far={1.4}
        resolution={512}
        color={shadowColor}
      />
    </>
  );
}
