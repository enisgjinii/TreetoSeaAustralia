"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { BoardConfig } from "@/features/surfboard/types";
import { getBoardDimensions } from "@/features/surfboard/presets/boards";
import { prepareFishGeometry, type FishGeometryResult } from "@/features/surfboard/geometry/fishBody";
import { getProceduralBoard } from "@/features/surfboard/geometry/procedural";
import { sampleOutlineHalfWidth, sampleSurface } from "@/features/surfboard/geometry/surface";
import { useWoodMaterial } from "@/features/surfboard/materials/useWoodMaterial";
import { useReducedMotion } from "@/hooks/useThemeMode";
import { Fins } from "./Fins";
import { HotspotProjector } from "./HotspotMarkers";

const fishCache = new WeakMap<THREE.BufferGeometry, FishGeometryResult>();

function useFishGeometry() {
  const { scene } = useGLTF("/models/fish-body.glb");
  return useMemo(() => {
    const body = scene.getObjectByName("SurfboardBody") as THREE.Mesh | undefined;
    if (!body) throw new Error("The reference surfboard body could not be found.");
    const cached = fishCache.get(body.geometry);
    if (cached) return cached;
    const result = prepareFishGeometry(body.geometry);
    fishCache.set(body.geometry, result);
    return result;
  }, [scene]);
}

interface ModelProps {
  config: BoardConfig;
  position?: [number, number, number];
  autoRotate: boolean;
  showHotspots: boolean;
  interactive: boolean;
}

function useBoardRotation(
  groupRef: React.RefObject<THREE.Group | null>,
  autoRotate: boolean,
  enabled: boolean,
) {
  const reduced = useReducedMotion();

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    if (autoRotate && enabled && !reduced) {
      group.rotation.y += Math.min(delta, 0.05) * 0.19;
      return;
    }
    const current = group.rotation.y;
    const shortest = Math.atan2(Math.sin(-current), Math.cos(-current));
    const factor = reduced ? 1 : 1 - Math.exp(-3.4 * Math.min(delta, 0.05));
    group.rotation.y = current + shortest * factor;
  });
}

function FishModel({
  config,
  position,
  autoRotate,
  showHotspots,
  interactive,
}: ModelProps) {
  const fish = useFishGeometry();
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  const material = useWoodMaterial({ timber: config.timber, surface: config.surface, reducedMotion: reduced });
  const dims = getBoardDimensions(config.board, config.lengthIn);
  const scale = dims.lengthM / fish.baseLength;

  useBoardRotation(groupRef, autoRotate, interactive);

  const sampleDeck = useCallback(
    (x: number, y: number) => sampleSurface(fish.geometry, x, y, "deck"),
    [fish.geometry],
  );
  const sampleBottom = useCallback(
    (x: number, y: number) => sampleSurface(fish.geometry, x, y, "bottom"),
    [fish.geometry],
  );
  const sampleHalfWidth = useCallback(
    (y: number) => sampleOutlineHalfWidth(fish.geometry, y),
    [fish.geometry],
  );

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh ref={meshRef} geometry={fish.geometry} material={material} castShadow receiveShadow />
      <Fins
        setup={config.fins}
        baseLength={fish.baseLength}
        baseWidth={fish.baseWidth}
        timber={config.timber}
        sampleBottom={sampleBottom}
        sampleHalfWidth={sampleHalfWidth}
      />
      <HotspotProjector
        baseLength={fish.baseLength}
        baseWidth={fish.baseWidth}
        sampleDeck={sampleDeck}
        sampleBottom={sampleBottom}
        sampleHalfWidth={sampleHalfWidth}
        boardRef={meshRef}
        visible={showHotspots}
      />
    </group>
  );
}

function ProceduralModel({
  config,
  position,
  autoRotate,
  showHotspots,
  interactive,
}: ModelProps) {
  const result = useMemo(() => getProceduralBoard(config.board), [config.board]);
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  const material = useWoodMaterial({ timber: config.timber, surface: config.surface, reducedMotion: reduced });
  const dims = getBoardDimensions(config.board, config.lengthIn);
  const scale = dims.lengthM / result.baseLength;

  useBoardRotation(groupRef, autoRotate, interactive);

  const sampleDeck = useCallback(
    (x: number, y: number) => sampleSurface(result.geometry, x, y, "deck"),
    [result.geometry],
  );
  const sampleBottom = useCallback(
    (x: number, y: number) => sampleSurface(result.geometry, x, y, "bottom"),
    [result.geometry],
  );
  const sampleHalfWidth = useCallback(
    (y: number) => sampleOutlineHalfWidth(result.geometry, y),
    [result.geometry],
  );

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh ref={meshRef} geometry={result.geometry} material={material} castShadow receiveShadow />
      <Fins
        setup={config.fins}
        baseLength={result.baseLength}
        baseWidth={result.baseWidth}
        timber={config.timber}
        sampleBottom={sampleBottom}
        sampleHalfWidth={sampleHalfWidth}
      />
      <HotspotProjector
        baseLength={result.baseLength}
        baseWidth={result.baseWidth}
        sampleDeck={sampleDeck}
        sampleBottom={sampleBottom}
        sampleHalfWidth={sampleHalfWidth}
        boardRef={meshRef}
        visible={showHotspots}
      />
    </group>
  );
}

export function SurfboardModel(props: ModelProps) {
  return (
    <Suspense fallback={null}>
      {props.config.board === "fish" ? <FishModel {...props} /> : <ProceduralModel {...props} />}
    </Suspense>
  );
}

export function preloadReferenceModel() {
  useGLTF.preload("/models/fish-body.glb");
}
