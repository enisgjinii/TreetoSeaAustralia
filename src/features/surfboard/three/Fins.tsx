"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { FinSetupId, TimberId } from "@/features/surfboard/types";
import { resolveFins } from "@/features/surfboard/presets/fins";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { getFinGeometry } from "@/features/surfboard/geometry/finGeometry";

interface FinsProps {
  setup: FinSetupId;
  baseLength: number;
  baseWidth: number;
  timber: TimberId;
  sampleBottom: (x: number, y: number) => number | null;
  sampleHalfWidth: (y: number) => number | null;
}

export function Fins({
  setup,
  baseLength,
  baseWidth,
  timber,
  sampleBottom,
  sampleHalfWidth,
}: FinsProps) {
  const geometry = getFinGeometry();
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

  const color = useMemo(() => {
    const preset = TIMBER_PRESETS[timber];
    return new THREE.Color(preset.dark).lerp(new THREE.Color(preset.base), 0.18);
  }, [timber]);

  return (
    <group>
      {fins.map((fin) => {
        const outline = sampleHalfWidth(fin.y) ?? baseWidth / 2;
        const x =
          fin.x === 0
            ? 0
            : Math.sign(fin.x) * Math.min(Math.abs(fin.x), outline * 0.76);
        const surface = sampleBottom(x, fin.y) ?? -baseWidth * 0.08;
        const cant = (fin.cant * Math.PI) / 180;
        const toe = (fin.toe * Math.PI) / 180;
        const cantSign = x < 0 ? -1 : 1;
        const toeSign = x < 0 ? 1 : -1;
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
                roughness={0.26}
                metalness={0}
                clearcoat={0.85}
                clearcoatRoughness={0.12}
                envMapIntensity={1.2}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
