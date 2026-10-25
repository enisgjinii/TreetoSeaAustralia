"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { HOTSPOTS } from "@/features/surfboard/presets/hotspots";
import type { CameraPreset, HotspotId } from "@/features/surfboard/types";
import { useStudioStore } from "@/stores/studio-store";
import { cn } from "@/lib/utils";
import { hideAllHotspots, publishHotspot, readHotspot } from "./hotspotProjection";

const VISIBLE_BY_VIEW: Record<CameraPreset, HotspotId[]> = {
  hero: ["timber", "rail", "profile", "finish"],
  deck: ["timber", "rail", "profile", "finish"],
  profile: ["rail", "profile"],
  bottom: ["fins", "rail"],
  hand: [],
  detail: [],
  fins: [],
};

interface HotspotProjectorProps {
  baseLength: number;
  baseWidth: number;
  sampleDeck: (x: number, y: number) => number | null;
  sampleBottom: (x: number, y: number) => number | null;
  sampleHalfWidth: (y: number) => number | null;
  boardRef: React.RefObject<THREE.Mesh | null>;
  visible: boolean;
}

export function HotspotProjector({
  baseLength,
  baseWidth,
  sampleDeck,
  sampleBottom,
  sampleHalfWidth,
  boardRef,
  visible,
}: HotspotProjectorProps) {
  const view = useStudioStore((state) => state.view);
  const hotspot = useStudioStore((state) => state.hotspot);
  const autoRotate = useStudioStore((state) => state.autoRotate);
  const { camera, size } = useThree();
  const vector = useRef(new THREE.Vector3());

  const points = useMemo(() => {
    const W = baseWidth / 2;
    const L = baseLength / 2;
    const deck = (x: number, y: number) => (sampleDeck(x, y) ?? 0.02) + 0.004;
    const bottom = (x: number, y: number) => (sampleBottom(x, y) ?? -0.02) - 0.004;
    const halfWidth = (y: number) => sampleHalfWidth(y) ?? W;
    const railY = -L * 0.02;
    const finsY = -L * 0.52;
    const timberY = L * 0.3;
    const finishY = L * 0.03;
    const railX = halfWidth(railY) * 0.82;
    const finsX = halfWidth(finsY) * 0.38;
    const timberX = -halfWidth(timberY) * 0.42;
    const finishX = halfWidth(finishY) * 0.38;
    const entries: Array<{ id: HotspotId; position: [number, number, number] }> = [
      { id: "timber", position: [timberX, timberY, deck(timberX, timberY)] },
      { id: "rail", position: [railX, railY, deck(railX, railY) - 0.008] },
      { id: "fins", position: [finsX, finsY, bottom(finsX, finsY)] },
      { id: "profile", position: [0, L * 0.62, deck(0, L * 0.62)] },
      { id: "finish", position: [finishX, finishY, deck(finishX, finishY)] },
    ];
    return entries;
  }, [baseLength, baseWidth, sampleDeck, sampleBottom, sampleHalfWidth]);

  useFrame(() => {
    const board = boardRef.current;
    if (!board) return;
    const allowed =
      visible && !autoRotate && !(view === "detail" && hotspot) ? VISIBLE_BY_VIEW[view] : [];
    for (const point of points) {
      if (!allowed.includes(point.id)) {
        publishHotspot(point.id, { x: 0, y: 0, visible: false });
        continue;
      }
      vector.current.set(point.position[0], point.position[1], point.position[2]);
      board.localToWorld(vector.current);
      vector.current.project(camera);
      const x = (vector.current.x * 0.5 + 0.5) * size.width;
      const y = (-vector.current.y * 0.5 + 0.5) * size.height;
      const inFrame =
        vector.current.z > -1 &&
        vector.current.z < 1 &&
        vector.current.x > -1.12 &&
        vector.current.x < 1.12 &&
        vector.current.y > -1.12 &&
        vector.current.y < 1.12;
      publishHotspot(point.id, { x, y, visible: inFrame });
    }
  });

  useEffect(() => {
    if (!visible || autoRotate) hideAllHotspots();
  }, [visible, autoRotate]);

  return null;
}

export function HotspotLayer() {
  const hotspot = useStudioStore((state) => state.hotspot);
  const view = useStudioStore((state) => state.view);
  const autoRotate = useStudioStore((state) => state.autoRotate);
  const detailsVisible = useStudioStore((state) => state.detailsVisible);
  const compare = useStudioStore((state) => state.compare);
  const openHotspot = useStudioStore((state) => state.openHotspot);
  const refs = useRef<Partial<Record<HotspotId, HTMLButtonElement | null>>>({});

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      (Object.keys(HOTSPOTS) as HotspotId[]).forEach((id) => {
        const element = refs.current[id];
        if (!element) return;
        const point = readHotspot(id);
        element.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
        element.style.opacity = point.visible ? "1" : "0";
        element.style.pointerEvents = point.visible ? "auto" : "none";
        element.tabIndex = point.visible ? 0 : -1;
      });
      frame = window.requestAnimationFrame(tick);
    };
    tick();
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!detailsVisible || compare.enabled || autoRotate) return null;
  const allowed = view === "detail" && hotspot ? [] : VISIBLE_BY_VIEW[view];

  return (
    <div aria-label="Concept detail points" className="pointer-events-none absolute inset-0 z-[18]">
      {(Object.keys(HOTSPOTS) as HotspotId[]).map((id) => {
        if (!allowed.includes(id)) return null;
        const definition = HOTSPOTS[id];
        const active = hotspot === id;
        return (
          <button
            key={id}
            ref={(element) => {
              refs.current[id] = element;
            }}
            type="button"
            onClick={() => openHotspot(id)}
            aria-label={`${definition.title} — open concept note`}
            aria-pressed={active}
            title={definition.shortTitle}
            style={{ opacity: 0, pointerEvents: "none" }}
            className={cn(
              "absolute left-0 top-0 grid size-[26px] place-items-center rounded-full border shadow-[0_4px_14px_rgba(15,20,22,0.28)] transition-[background-color,border-color,color,scale] duration-300",
              active
                ? "scale-110 border-[#f8f7f4] bg-[var(--ocean)] text-white"
                : "border-white/85 bg-[color-mix(in_srgb,var(--text)_88%,transparent)] text-[var(--bg)] hover:scale-110 hover:bg-[var(--ocean)] hover:text-white",
            )}
          >
            {!active && (
              <span
                aria-hidden
                className="absolute inset-0 rounded-full border border-current opacity-40 [animation:pulse-ring_2.8s_ease-out_infinite]"
              />
            )}
            <span aria-hidden className="size-[5px] rounded-full bg-current" />
          </button>
        );
      })}
    </div>
  );
}
