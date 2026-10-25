"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { BoardConfig } from "@/features/surfboard/types";
import { getBoardDimensions } from "@/features/surfboard/presets/boards";
import {
  prepareFishGeometry,
  type FishGeometryResult,
} from "@/features/surfboard/geometry/fishBody";
import { getProceduralBoard } from "@/features/surfboard/geometry/procedural";
import { sampleOutlineHalfWidth, sampleSurface } from "@/features/surfboard/geometry/surface";
import { useWoodMaterial } from "@/features/surfboard/materials/useWoodMaterial";
import { useStudioStore } from "@/stores/studio-store";
import { useReducedMotion } from "@/hooks/useThemeMode";
import { Fins } from "./Fins";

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
  interactive: boolean;
  pose?: BoardPose;
}

/** A resting orientation for the board, e.g. carried under an arm. */
export interface BoardPose {
  x: number;
  y: number;
  z: number;
}

/** The parts of a configuration that belong to the outline itself. */
type ShapeIdentity = Pick<BoardConfig, "board" | "lengthIn" | "fins">;

/** Angular speed of the shape reveal, in radians per second. */
const REVEAL_SPEED = 7.6;
const SWELL_SCALE = 0.07;
const SWELL_LIFT = 0.022;
const SWELL_DEPTH = 0.055;
const SWELL_TILT = 0.05;
const easeInCubic = (t: number) => t * t * t;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

const identityOf = (config: BoardConfig): ShapeIdentity => ({
  board: config.board,
  lengthIn: config.lengthIn,
  fins: config.fins,
});

const sameShape = (a: ShapeIdentity, b: ShapeIdentity) =>
  a.board === b.board && a.lengthIn === b.lengthIn && a.fins === b.fins;

/** First angle at or after `from` where the board is edge-on to the camera. */
function nextEdgeOn(from: number) {
  const edge = Math.PI / 2;
  return edge + Math.ceil((from - edge) / Math.PI) * Math.PI;
}

/** First full turn at or after `from`, so the reveal always ends facing front. */
function nextFullTurn(from: number) {
  return Math.ceil(from / (Math.PI * 2)) * Math.PI * 2;
}

interface RevealFlight {
  elapsed: number;
  swapped: boolean;
  startYaw: number;
  edgeYaw: number;
  endYaw: number;
  outDuration: number;
  inDuration: number;
}

/**
 * A shape change plays as one turn of the board: it swings away until it is
 * edge-on, swaps geometry on that hidden frame, then carries the new outline
 * round into place while swelling and settling. An interrupted turn simply
 * retargets the nearest edge-on, so fast clicking never snaps.
 */
function useShapeReveal(config: BoardConfig, instant: boolean) {
  const [shape, setShape] = useState<ShapeIdentity>(() => identityOf(config));
  const groupRef = useRef<THREE.Group>(null);
  const flight = useRef<RevealFlight | null>(null);
  const previousBoard = useRef(config.board);

  // Frames and effects read the freshest store values without resubscribing.
  const live = useRef(config);
  live.current = config;
  const still = useRef(instant);
  still.current = instant;

  /** Adopt the newest store shape without churning a render when nothing moved. */
  const showLive = useCallback(() => {
    const next = identityOf(live.current);
    setShape((current) => (sameShape(current, next) ? current : next));
  }, []);

  useEffect(() => {
    if (previousBoard.current === config.board) return;
    previousBoard.current = config.board;

    if (still.current) {
      flight.current = null;
      showLive();
      return;
    }

    const startYaw = groupRef.current?.rotation.y ?? 0;
    const edgeYaw = nextEdgeOn(startYaw);
    const endYaw = nextFullTurn(edgeYaw);
    flight.current = {
      elapsed: 0,
      swapped: false,
      startYaw,
      edgeYaw,
      endYaw,
      outDuration: Math.max(0.12, (edgeYaw - startYaw) / REVEAL_SPEED),
      inDuration: Math.max(0.2, (endYaw - edgeYaw) / REVEAL_SPEED),
    };
  }, [config.board, showLive]);

  // Length and fin edits outside a turn follow the store immediately.
  useEffect(() => {
    if (flight.current) return;
    showLive();
  }, [config.board, config.lengthIn, config.fins, showLive]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    const active = flight.current;
    if (!group || !active) return;

    active.elapsed += Math.min(delta, 0.05);

    if (!active.swapped && active.elapsed >= active.outDuration) {
      active.swapped = true;
      showLive();
    }

    const total = active.outDuration + active.inDuration;
    const swell = Math.sin(Math.PI * Math.min(1, active.elapsed / total));
    group.scale.setScalar(1 - SWELL_SCALE * swell);
    group.position.set(0, SWELL_LIFT * swell, SWELL_DEPTH * swell);
    group.rotation.z = SWELL_TILT * swell;

    if (active.elapsed < active.outDuration) {
      const t = active.elapsed / active.outDuration;
      group.rotation.y = active.startYaw + (active.edgeYaw - active.startYaw) * easeInCubic(t);
      return;
    }

    const t = Math.min(1, (active.elapsed - active.outDuration) / active.inDuration);
    group.rotation.y = active.edgeYaw + (active.endYaw - active.edgeYaw) * easeOutCubic(t);

    if (t >= 1) {
      flight.current = null;
      group.rotation.set(0, 0, 0);
      group.position.set(0, 0, 0);
      group.scale.setScalar(1);
      showLive();
    }
  });

  return { shape, groupRef };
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

/** Eases the board into a pose instead of snapping it there. */
function useBoardPose(
  groupRef: React.RefObject<THREE.Group | null>,
  pose: BoardPose | undefined,
  reduced: boolean,
) {
  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    // Lay the board down first, then tilt it toward the camera.
    if (group.rotation.order !== "ZXY") group.rotation.order = "ZXY";
    const damping = reduced ? 1000 : 4.6;
    const step = Math.min(delta, 0.05);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, pose?.x ?? 0, damping, step);
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, pose?.y ?? 0, damping, step);
    group.rotation.z = THREE.MathUtils.damp(group.rotation.z, pose?.z ?? 0, damping, step);
  });
}

/** Eases the board between slots, so pairs slide instead of jumping. */
function useModelPosition(
  groupRef: React.RefObject<THREE.Group | null>,
  position: [number, number, number] | undefined,
  reduced: boolean,
) {
  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const damping = reduced ? 1000 : 5.5;
    const step = Math.min(delta, 0.05);
    const target = position ?? [0, 0, 0];
    group.position.x = THREE.MathUtils.damp(group.position.x, target[0], damping, step);
    group.position.y = THREE.MathUtils.damp(group.position.y, target[1], damping, step);
    group.position.z = THREE.MathUtils.damp(group.position.z, target[2], damping, step);
  });
}

function FishModel({ config, autoRotate, interactive }: Omit<ModelProps, "position">) {
  const fish = useFishGeometry();
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  const material = useWoodMaterial({
    timber: config.timber,
    surface: config.surface,
    reducedMotion: reduced,
  });
  const dims = getBoardDimensions(config.board, config.lengthIn);
  const scale = dims.lengthM / fish.baseLength;

  useBoardRotation(groupRef, autoRotate, interactive);

  const sampleBottom = useCallback(
    (x: number, y: number) => sampleSurface(fish.geometry, x, y, "bottom"),
    [fish.geometry],
  );
  const sampleHalfWidth = useCallback(
    (y: number) => sampleOutlineHalfWidth(fish.geometry, y),
    [fish.geometry],
  );

  return (
    <group ref={groupRef} scale={scale}>
      <mesh ref={meshRef} geometry={fish.geometry} material={material} castShadow receiveShadow />
      <Fins
        setup={config.fins}
        tone={config.finTone}
        customColor={config.finColor}
        logo={config.finLogo}
        mark={config.finMark}
        baseLength={fish.baseLength}
        baseWidth={fish.baseWidth}
        timber={config.timber}
        sampleBottom={sampleBottom}
        sampleHalfWidth={sampleHalfWidth}
      />
    </group>
  );
}

function ProceduralModel({ config, autoRotate, interactive }: Omit<ModelProps, "position">) {
  const result = useMemo(() => getProceduralBoard(config.board), [config.board]);
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  const material = useWoodMaterial({
    timber: config.timber,
    surface: config.surface,
    reducedMotion: reduced,
  });
  const dims = getBoardDimensions(config.board, config.lengthIn);
  const scale = dims.lengthM / result.baseLength;

  useBoardRotation(groupRef, autoRotate, interactive);

  const sampleBottom = useCallback(
    (x: number, y: number) => sampleSurface(result.geometry, x, y, "bottom"),
    [result.geometry],
  );
  const sampleHalfWidth = useCallback(
    (y: number) => sampleOutlineHalfWidth(result.geometry, y),
    [result.geometry],
  );

  return (
    <group ref={groupRef} scale={scale}>
      <mesh ref={meshRef} geometry={result.geometry} material={material} castShadow receiveShadow />
      <Fins
        setup={config.fins}
        tone={config.finTone}
        customColor={config.finColor}
        logo={config.finLogo}
        mark={config.finMark}
        baseLength={result.baseLength}
        baseWidth={result.baseWidth}
        timber={config.timber}
        sampleBottom={sampleBottom}
        sampleHalfWidth={sampleHalfWidth}
      />
    </group>
  );
}

export function SurfboardModel({ config, position, autoRotate, interactive, pose }: ModelProps) {
  const hydrated = useStudioStore((state) => state.hydrated);
  const reduced = useReducedMotion();
  // A restored configuration should simply appear; only a deliberate pick turns.
  const { shape, groupRef } = useShapeReveal(config, reduced || !hydrated);
  const poseRef = useRef<THREE.Group>(null);
  useBoardPose(poseRef, pose, reduced);
  const positionRef = useRef<THREE.Group>(null);
  useModelPosition(positionRef, position, reduced);
  const shown = useMemo(() => ({ ...config, ...shape }), [config, shape]);

  return (
    <group ref={positionRef}>
      <group ref={poseRef}>
        <group ref={groupRef}>
          <Suspense fallback={null}>
            {shown.board === "fish" ? (
              <FishModel config={shown} autoRotate={autoRotate} interactive={interactive} />
            ) : (
              <ProceduralModel config={shown} autoRotate={autoRotate} interactive={interactive} />
            )}
          </Suspense>
        </group>
      </group>
    </group>
  );
}

export function preloadReferenceModel() {
  useGLTF.preload("/models/fish-body.glb");
}
