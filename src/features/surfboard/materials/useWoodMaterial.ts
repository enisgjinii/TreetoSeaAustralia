"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { SurfaceFinishId, TimberId } from "@/features/surfboard/types";
import { SURFACE_FINISHES } from "@/features/surfboard/presets/finishes";
import { getWoodTexture, warmWoodTextures } from "./woodTextures";

const whiteTexture = (() => {
  const data = new Uint8Array([255, 255, 255, 255]);
  const texture = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  texture.needsUpdate = true;
  return texture;
})();

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

interface WoodMaterialOptions {
  timber: TimberId;
  surface: SurfaceFinishId;
  reducedMotion: boolean;
}

export function useWoodMaterial({ timber, surface, reducedMotion }: WoodMaterialOptions) {
  const initial = useMemo(() => getWoodTexture(timber), [timber]);
  const uniforms = useRef({
    uMapA: { value: initial.color },
    uMapB: { value: initial.color },
    uMix: { value: 0 },
  });
  const currentTimber = useRef(timber);
  const transition = useRef<{ elapsed: number; duration: number } | null>(null);
  const targetFinish = useRef(SURFACE_FINISHES[surface]);

  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: SURFACE_FINISHES[surface].roughness,
      metalness: 0,
      clearcoat: SURFACE_FINISHES[surface].clearcoat,
      clearcoatRoughness: SURFACE_FINISHES[surface].clearcoatRoughness,
      envMapIntensity: SURFACE_FINISHES[surface].envMapIntensity,
      specularIntensity: SURFACE_FINISHES[surface].specularIntensity,
      bumpMap: initial.bump,
      bumpScale: SURFACE_FINISHES[surface].bumpScale,
      vertexColors: true,
      map: whiteTexture,
      side: THREE.FrontSide,
    });
    mat.customProgramCacheKey = () => "tts-wood-mix-v1";
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uMapA = uniforms.current.uMapA;
      shader.uniforms.uMapB = uniforms.current.uMapB;
      shader.uniforms.uMix = uniforms.current.uMix;
      shader.fragmentShader = `uniform sampler2D uMapA;\nuniform sampler2D uMapB;\nuniform float uMix;\n${shader.fragmentShader}`;
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
        // The new timber is poured in from the nose: the front travels down the
        // board's v axis, leaving the fresh grain above it.
        float front = 1.04 - uMix * 1.08;
        float mask = smoothstep( front - 0.045, front + 0.045, vMapUv.y );
        vec4 texelA = texture2D( uMapA, vMapUv );
        vec4 texelB = texture2D( uMapB, vMapUv );
        vec4 sampledDiffuseColor = mix( texelA, texelB, mask );
        diffuseColor *= sampledDiffuseColor;

        // A wet glint that runs with the front, gone once the pour settles.
        float wet = exp( -pow( ( vMapUv.y - front ) / 0.018, 2.0 ) );
        diffuseColor.rgb += vec3( 0.11 ) * wet * sin( 3.14159265 * uMix );
        `,
      );
    };
    return mat;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    targetFinish.current = SURFACE_FINISHES[surface];
  }, [surface]);

  useEffect(() => {
    if (currentTimber.current === timber) return;
    const next = getWoodTexture(timber);
    const previous = uniforms.current.uMapB.value;
    uniforms.current.uMapA.value = previous;
    uniforms.current.uMapB.value = next.color;
    uniforms.current.uMix.value = 0;
    transition.current = { elapsed: 0, duration: reducedMotion ? 0.01 : 1.05 };
    material.bumpMap = next.bump;
    currentTimber.current = timber;
  }, [timber, material, reducedMotion]);

  useEffect(() => {
    warmWoodTextures();
  }, []);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    const finish = targetFinish.current;
    const lambda = reducedMotion ? 1000 : 7.5;
    material.roughness = THREE.MathUtils.damp(material.roughness, finish.roughness, lambda, d);
    material.clearcoat = THREE.MathUtils.damp(material.clearcoat, finish.clearcoat, lambda, d);
    material.clearcoatRoughness = THREE.MathUtils.damp(
      material.clearcoatRoughness,
      finish.clearcoatRoughness,
      lambda,
      d,
    );
    material.envMapIntensity = THREE.MathUtils.damp(
      material.envMapIntensity,
      finish.envMapIntensity,
      lambda,
      d,
    );
    material.bumpScale = THREE.MathUtils.damp(material.bumpScale, finish.bumpScale, lambda, d);
    material.specularIntensity = THREE.MathUtils.damp(
      material.specularIntensity,
      finish.specularIntensity,
      lambda,
      d,
    );

    if (transition.current) {
      transition.current.elapsed += d;
      const raw = Math.min(1, transition.current.elapsed / transition.current.duration);
      uniforms.current.uMix.value = easeInOutCubic(raw);
      if (raw >= 1) {
        uniforms.current.uMapA.value = uniforms.current.uMapB.value;
        uniforms.current.uMix.value = 0;
        transition.current = null;
      }
    }
  });

  return material;
}
