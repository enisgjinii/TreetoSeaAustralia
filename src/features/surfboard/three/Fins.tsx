"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { FinSetupId, FinToneId, TimberId } from "@/features/surfboard/types";
import { resolveFins } from "@/features/surfboard/presets/fins";
import { FIN_TONES, CUSTOM_FIN_SHADE } from "@/features/surfboard/presets/finTones";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { getFinGeometry } from "@/features/surfboard/geometry/finGeometry";

interface FinsProps {
  setup: FinSetupId;
  tone: FinToneId;
  /** A hand-picked colour that overrides the preset tone. */
  customColor?: string | null;
  /** An uploaded logo, stamped in place of the default wave mark. */
  logo?: string | null;
  mark: boolean;
  baseLength: number;
  baseWidth: number;
  timber: TimberId;
  sampleBottom: (x: number, y: number) => number | null;
  sampleHalfWidth: (y: number) => number | null;
}

const markTextures = new Map<"ink" | "bone", THREE.CanvasTexture>();

/** A stamped wave inside a ring — drawn once per ink colour and reused. */
function getMarkTexture(ink: "ink" | "bone") {
  const cached = markTextures.get(ink);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const stroke = ink === "ink" ? "#141618" : "#f4eede";
    ctx.strokeStyle = stroke;
    ctx.fillStyle = stroke;
    ctx.lineCap = "round";

    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 262, 206, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(118, 300);
    ctx.bezierCurveTo(176, 232, 238, 232, 256, 274);
    ctx.bezierCurveTo(274, 316, 336, 316, 394, 248);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 168, 13, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  markTextures.set(ink, texture);
  return texture;
}

export function Fins({
  setup,
  tone,
  customColor = null,
  logo = null,
  mark,
  baseLength,
  baseWidth,
  timber,
  sampleBottom,
  sampleHalfWidth,
}: FinsProps) {
  const geometry = getFinGeometry();
  const bounds = geometry.boundingBox;
  const fins = useMemo(
    () =>
      resolveFins(setup, {
        lengthM: baseLength,
        widthM: baseWidth,
        thicknessM: baseWidth * 0.12,
        lengthIn: baseLength * 39.37,
        widthIn: baseWidth * 39.37,
        thicknessIn: baseWidth * 4.72,
        scale: 1,
      }),
    [setup, baseLength, baseWidth],
  );

  const preset = FIN_TONES[tone];
  const shade = customColor ? CUSTOM_FIN_SHADE : preset;

  const color = useMemo(() => {
    if (customColor) return new THREE.Color(customColor);
    if (preset.color) return new THREE.Color(preset.color);
    const timberPreset = TIMBER_PRESETS[timber];
    return new THREE.Color(timberPreset.dark).lerp(new THREE.Color(timberPreset.base), 0.18);
  }, [customColor, preset.color, timber]);

  // The stamp flips to ink on a pale pick, so it always reads on the fin.
  const markInk = useMemo<"ink" | "bone">(() => {
    if (!customColor) return preset.ink;
    const picked = new THREE.Color(customColor);
    const luminance = 0.2126 * picked.r + 0.7152 * picked.g + 0.0722 * picked.b;
    return luminance > 0.32 ? "ink" : "bone";
  }, [customColor, preset.ink]);

  const markTexture = useMemo(() => (mark ? getMarkTexture(markInk) : null), [mark, markInk]);

  const logoTexture = useMemo(() => {
    if (!mark || !logo) return null;
    const texture = new THREE.TextureLoader().load(logo);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, [mark, logo]);

  useEffect(() => () => logoTexture?.dispose(), [logoTexture]);

  const activeMark = logoTexture ?? markTexture;

  return (
    <group>
      {fins.map((fin) => {
        const outline = sampleHalfWidth(fin.y) ?? baseWidth / 2;
        const x = fin.x === 0 ? 0 : Math.sign(fin.x) * Math.min(Math.abs(fin.x), outline * 0.76);
        const surface = sampleBottom(x, fin.y) ?? -baseWidth * 0.08;
        const cant = (fin.cant * Math.PI) / 180;
        const toe = (fin.toe * Math.PI) / 180;
        const cantSign = x < 0 ? -1 : 1;
        const toeSign = x < 0 ? 1 : -1;
        // Sit the stamp just off each real face of the extruded fin.
        const faceMin = (bounds?.min.x ?? -0.026) * fin.chord;
        const faceMax = (bounds?.max.x ?? 0.026) * fin.chord;
        const markSize = fin.height * 0.32;
        return (
          <group
            key={fin.id}
            position={[x, fin.y, surface + 0.001]}
            rotation={[0, cantSign * cant, toeSign * toe]}
          >
            <mesh
              geometry={geometry}
              scale={[fin.chord, fin.chord, fin.height]}
              castShadow
              receiveShadow
            >
              <meshPhysicalMaterial
                color={color}
                roughness={shade.roughness}
                metalness={0}
                clearcoat={shade.clearcoat}
                clearcoatRoughness={shade.clearcoatRoughness}
                envMapIntensity={1.2}
                side={THREE.DoubleSide}
              />
            </mesh>
            {activeMark &&
              [1, -1].map((side) => (
                <mesh
                  key={side}
                  position={[
                    side > 0 ? faceMax + 0.0006 : faceMin - 0.0006,
                    fin.chord * 0.2,
                    -fin.height * 0.36,
                  ]}
                  rotation={[0, (side * Math.PI) / 2, 0]}
                  scale={markSize}
                >
                  <planeGeometry args={[1, 1]} />
                  <meshBasicMaterial
                    map={activeMark}
                    transparent
                    depthWrite={false}
                    toneMapped={false}
                  />
                </mesh>
              ))}
          </group>
        );
      })}
    </group>
  );
}
