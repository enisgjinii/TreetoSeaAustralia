"use client";

import { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { CameraPreset, HotspotId } from "@/features/surfboard/types";
import { useReducedMotion } from "@/hooks/useThemeMode";
import { clamp } from "@/lib/utils";
import { cinematicTime } from "./cinematic";

const zoomListeners = new Set<(factor: number) => void>();
const resetListeners = new Set<() => void>();
const paintListeners = new Set<() => void>();

export function zoomStage(factor: number) {
  zoomListeners.forEach((listener) => listener(factor));
}

export function resetStageCamera() {
  resetListeners.forEach((listener) => listener());
}

/** A slow breath of the camera that runs alongside a fresh timber pour. */
export function paintStageCamera() {
  paintListeners.forEach((listener) => listener());
}

/** Matches the material's pour so picture and timber move as one. */
const PAINT_DURATION = 1050;

interface CameraRigProps {
  view: CameraPreset;
  hotspot: HotspotId | null;
  length: number;
  compare: boolean;
  compareSpan: number;
}

const VIEW_ANGLES: Record<CameraPreset, { yaw: number; pitch: number; zoom: number }> = {
  hero: { yaw: 0.62, pitch: 0.15, zoom: 1 },
  deck: { yaw: 0.03, pitch: 0.015, zoom: 0.93 },
  profile: { yaw: Math.PI / 2 + 0.015, pitch: 0.035, zoom: 0.94 },
  bottom: { yaw: Math.PI - 0.06, pitch: -0.025, zoom: 0.93 },
  // Carried under the arm: close, slightly above, three-quarter from behind.
  hand: { yaw: 0.42, pitch: 0.26, zoom: 0.95 },
  detail: { yaw: 0.4, pitch: 0.04, zoom: 0.58 },
};

const DETAIL_TARGETS: Record<HotspotId, { y: number; yaw: number; zoom: number }> = {
  timber: { y: 0.28, yaw: 0.38, zoom: 0.6 },
  rail: { y: -0.02, yaw: 1.08, zoom: 0.5 },
  fins: { y: -0.44, yaw: Math.PI - 0.4, zoom: 0.55 },
  profile: { y: 0.48, yaw: 0.44, zoom: 0.58 },
  finish: { y: 0.06, yaw: -0.36, zoom: 0.58 },
};

/** A one-shot cinematic move between two camera presets. */
type ViewFlight = {
  startedAt: number;
  duration: number;
  fromYaw: number;
  fromPitch: number;
  fromZoom: number;
  fromTargetY: number;
  toYaw: number;
  toPitch: number;
  toZoom: number;
  toTargetY: number;
};

const easeInOutQuart = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

/** Shortest signed angle, so the rig never spins the long way round. */
const shortestAngle = (from: number, to: number) => {
  const turn = Math.PI * 2;
  return ((((to - from + Math.PI) % turn) + turn) % turn) - Math.PI;
};

function presetState(
  view: CameraPreset,
  hotspot: HotspotId | null,
  length: number,
  compare: boolean,
) {
  const detail = view === "detail" && hotspot ? DETAIL_TARGETS[hotspot] : null;
  return {
    yaw: detail ? detail.yaw : VIEW_ANGLES[view].yaw,
    pitch: detail ? 0.045 : VIEW_ANGLES[view].pitch,
    zoom: detail ? detail.zoom : VIEW_ANGLES[view].zoom,
    targetY: compare ? 0 : detail ? (length / 2) * detail.y : 0,
  };
}

export function CameraRig({ view, hotspot, length, compare, compareSpan }: CameraRigProps) {
  const { camera, gl, size } = useThree();
  const reduced = useReducedMotion();
  const yaw = useRef(VIEW_ANGLES.hero.yaw);
  const pitch = useRef(VIEW_ANGLES.hero.pitch);
  const dragYaw = useRef(0);
  const dragPitch = useRef(0);
  const zoom = useRef(1);
  const target = useRef(new THREE.Vector3(0, 0, 0));
  const currentTarget = useRef(new THREE.Vector3(0, 0, 0));
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const flight = useRef<ViewFlight | null>(null);
  const appliedZoom = useRef(VIEW_ANGLES.hero.zoom);
  const settled = useRef(false);
  const paintStartedAt = useRef<number | null>(null);

  // Read through a ref so a flight always targets the freshest store state.
  const latest = useRef({ view, hotspot, length, compare, reduced });
  latest.current = { view, hotspot, length, compare, reduced };

  const applyPreset = useCallback(() => {
    const next = latest.current;
    const to = presetState(next.view, next.hotspot, next.length, next.compare);
    yaw.current = to.yaw;
    pitch.current = to.pitch;
    target.current.set(0, to.targetY, 0);
    currentTarget.current.set(0, to.targetY, 0);
    appliedZoom.current = to.zoom;
  }, []);

  const launchFlight = useCallback(() => {
    const next = latest.current;
    const to = presetState(next.view, next.hotspot, next.length, next.compare);
    const turn = Math.abs(shortestAngle(yaw.current, to.yaw));
    const alreadyThere =
      turn < 0.001 &&
      Math.abs(to.pitch - pitch.current) < 0.001 &&
      Math.abs(to.zoom - appliedZoom.current) < 0.001 &&
      Math.abs(to.targetY - target.current.y) < 0.001;
    if (alreadyThere) return;

    flight.current = {
      startedAt: performance.now(),
      duration: next.reduced ? 0 : 900,
      fromYaw: yaw.current,
      fromPitch: pitch.current,
      fromZoom: appliedZoom.current,
      fromTargetY: target.current.y,
      toYaw: to.yaw,
      toPitch: to.pitch,
      toZoom: to.zoom,
      toTargetY: to.targetY,
    };
  }, []);

  useEffect(() => {
    dragYaw.current = 0;
    dragPitch.current = 0;
    zoom.current = 1;
    if (!settled.current) {
      settled.current = true;
      applyPreset();
      return;
    }
    launchFlight();
  }, [view, hotspot, applyPreset, launchFlight]);

  useEffect(() => {
    const listener = (factor: number) => {
      zoom.current = clamp(zoom.current * factor, 0.55, 1.85);
    };
    const reset = () => {
      launchFlight();
      dragYaw.current = 0;
      dragPitch.current = 0;
      zoom.current = 1;
    };
    const paint = () => {
      paintStartedAt.current = performance.now();
    };
    zoomListeners.add(listener);
    resetListeners.add(reset);
    paintListeners.add(paint);
    return () => {
      zoomListeners.delete(listener);
      resetListeners.delete(reset);
      paintListeners.delete(paint);
    };
  }, [launchFlight]);

  useEffect(() => {
    const el = gl.domElement;
    el.style.cursor = "grab";
    el.style.touchAction = "pan-y";

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (cinematicTime() !== null) return;
      flight.current = null;
      dragging.current = true;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      el.style.cursor = "grabbing";
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        // ignore capture failures
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging.current) return;
      const dx = event.clientX - lastPointer.current.x;
      const dy = event.clientY - lastPointer.current.y;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      dragYaw.current -= dx * 0.0055;
      dragPitch.current = clamp(dragPitch.current + dy * 0.0038, -0.6, 0.62);
    };
    const onUp = () => {
      dragging.current = false;
      el.style.cursor = "grab";
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (cinematicTime() !== null) return;
      flight.current = null;
      zoom.current = clamp(zoom.current * (1 + event.deltaY * 0.0011), 0.55, 1.85);
    };
    const onDoubleClick = () => {
      if (cinematicTime() !== null) return;
      launchFlight();
      dragYaw.current = 0;
      dragPitch.current = 0;
      zoom.current = 1;
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("dblclick", onDoubleClick);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("dblclick", onDoubleClick);
    };
  }, [gl, launchFlight]);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    const now = performance.now();
    let pour = 0;
    if (paintStartedAt.current !== null) {
      const progress = (now - paintStartedAt.current) / PAINT_DURATION;
      if (progress >= 1 || reduced) paintStartedAt.current = null;
      else pour = Math.sin(Math.PI * progress);
    }

    // The play experience applies its own gentle dolly over the live framing.
    const cinema = cinematicTime();
    const reveal = cinema === null || reduced ? 0 : Math.sin(Math.PI * Math.min(1, cinema / 0.92));
    const cinemaZoom = 1 - 0.055 * reveal;
    const cinemaPitch = 0.02 * reveal;

    const fov = (camera as THREE.PerspectiveCamera).fov ?? 32;
    const vFov = THREE.MathUtils.degToRad(fov);
    const aspect = Math.max(0.45, size.width / Math.max(1, size.height));
    const verticalFit = (length / 2 / Math.tan(vFov / 2)) * 1.26 + 0.3;
    const horizontalFit = (compareSpan / 2 / Math.tan(vFov / 2) / aspect) * 1.24 + 0.2;
    const baseDistance = Math.max(verticalFit, horizontalFit);

    const place = (distance: number, bank = 0, pitchOffset = 0) => {
      const elevation = pitch.current + pitchOffset;
      const horizontal = Math.cos(elevation) * distance;
      camera.position.set(
        currentTarget.current.x + Math.sin(yaw.current) * horizontal,
        currentTarget.current.y + Math.sin(elevation) * distance,
        currentTarget.current.z + Math.cos(yaw.current) * horizontal,
      );
      camera.lookAt(currentTarget.current);
      if (bank !== 0) camera.rotateZ(bank);
    };

    // A view change plays as one scripted move: swing on the shortest arc,
    // pull back through the middle of the turn, bank slightly, then settle.
    const active = flight.current;
    if (active) {
      const t =
        active.duration <= 0
          ? 1
          : clamp((performance.now() - active.startedAt) / active.duration, 0, 1);
      const eased = easeInOutQuart(t);
      const swell = Math.sin(Math.PI * t);
      const turn = shortestAngle(active.fromYaw, active.toYaw);

      yaw.current = active.fromYaw + turn * eased;
      pitch.current = active.fromPitch + (active.toPitch - active.fromPitch) * eased;
      target.current.set(
        0,
        active.fromTargetY + (active.toTargetY - active.fromTargetY) * eased,
        0,
      );
      currentTarget.current.copy(target.current);
      appliedZoom.current = active.fromZoom + (active.toZoom - active.fromZoom) * eased;

      const dolly = reduced ? 0 : 0.16 * swell;
      const bank = reduced ? 0 : 0.03 * swell * Math.sign(turn || 1);
      place(
        baseDistance * appliedZoom.current * (1 + dolly) * cinemaZoom,
        bank,
        -0.02 * pour + cinemaPitch,
      );

      if (t >= 1) {
        yaw.current = active.toYaw;
        flight.current = null;
      }
      return;
    }

    const detail = view === "detail" && hotspot ? DETAIL_TARGETS[hotspot] : null;
    const desiredYaw = (detail ? detail.yaw : VIEW_ANGLES[view].yaw) + dragYaw.current;
    const desiredPitch = clamp(
      (detail ? 0.045 : VIEW_ANGLES[view].pitch) + dragPitch.current,
      -0.55,
      0.62,
    );
    const desiredZoom = (detail ? detail.zoom : VIEW_ANGLES[view].zoom) * zoom.current;
    const desiredTarget = new THREE.Vector3(0, detail ? (length / 2) * detail.y : 0, 0);
    if (compare) desiredTarget.set(0, 0, 0);

    const lambda = reduced ? 1000 : 5.4;
    yaw.current = THREE.MathUtils.damp(yaw.current, desiredYaw, lambda, d);
    pitch.current = THREE.MathUtils.damp(pitch.current, desiredPitch, lambda, d);
    target.current.x = THREE.MathUtils.damp(target.current.x, desiredTarget.x, lambda, d);
    target.current.y = THREE.MathUtils.damp(target.current.y, desiredTarget.y, lambda, d);
    target.current.z = THREE.MathUtils.damp(target.current.z, desiredTarget.z, lambda, d);
    currentTarget.current.lerp(target.current, 1 - Math.exp(-lambda * d));

    appliedZoom.current = desiredZoom;
    place(
      baseDistance * desiredZoom * (1 + 0.035 * pour) * cinemaZoom,
      0,
      -0.022 * pour + cinemaPitch,
    );
  });

  return null;
}
