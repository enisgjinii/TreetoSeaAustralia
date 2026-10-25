"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { CameraPreset, HotspotId } from "@/features/surfboard/types";
import { useReducedMotion } from "@/hooks/useThemeMode";
import { clamp } from "@/lib/utils";

const zoomListeners = new Set<(factor: number) => void>();
const resetListeners = new Set<() => void>();

export function zoomStage(factor: number) {
  zoomListeners.forEach((listener) => listener(factor));
}

export function resetStageCamera() {
  resetListeners.forEach((listener) => listener());
}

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
  detail: { yaw: 0.4, pitch: 0.04, zoom: 0.58 },
};

const DETAIL_TARGETS: Record<HotspotId, { y: number; yaw: number; zoom: number }> = {
  timber: { y: 0.28, yaw: 0.38, zoom: 0.6 },
  rail: { y: -0.02, yaw: 1.08, zoom: 0.5 },
  fins: { y: -0.44, yaw: Math.PI - 0.4, zoom: 0.55 },
  profile: { y: 0.48, yaw: 0.44, zoom: 0.58 },
  finish: { y: 0.06, yaw: -0.36, zoom: 0.58 },
};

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

  useEffect(() => {
    yaw.current = VIEW_ANGLES[view].yaw;
    pitch.current = VIEW_ANGLES[view].pitch;
    dragYaw.current = 0;
    dragPitch.current = 0;
    zoom.current = 1;
  }, [view, hotspot]);

  useEffect(() => {
    const listener = (factor: number) => {
      zoom.current = clamp(zoom.current * factor, 0.55, 1.85);
    };
    const reset = () => {
      dragYaw.current = 0;
      dragPitch.current = 0;
      zoom.current = 1;
    };
    zoomListeners.add(listener);
    resetListeners.add(reset);
    return () => {
      zoomListeners.delete(listener);
      resetListeners.delete(reset);
    };
  }, []);

  useEffect(() => {
    const el = gl.domElement;
    el.style.cursor = "grab";
    el.style.touchAction = "pan-y";

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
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
      zoom.current = clamp(zoom.current * (1 + event.deltaY * 0.0011), 0.55, 1.85);
    };
    const onDoubleClick = () => {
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
  }, [gl]);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 32;
    const vFov = THREE.MathUtils.degToRad(fov);
    const aspect = Math.max(0.45, size.width / Math.max(1, size.height));
    const verticalFit = (length / 2 / Math.tan(vFov / 2)) * 1.26 + 0.3;
    const horizontalFit = (compareSpan / 2 / Math.tan(vFov / 2) / aspect) * 1.24 + 0.2;
    const baseDistance = Math.max(verticalFit, horizontalFit);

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

    const distance = baseDistance * desiredZoom;
    const horizontal = Math.cos(pitch.current) * distance;
    camera.position.set(
      currentTarget.current.x + Math.sin(yaw.current) * horizontal,
      currentTarget.current.y + Math.sin(pitch.current) * distance,
      currentTarget.current.z + Math.cos(yaw.current) * horizontal,
    );
    camera.lookAt(currentTarget.current);
  });

  return null;
}
