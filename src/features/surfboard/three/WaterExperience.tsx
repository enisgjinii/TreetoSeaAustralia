"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  CINEMATIC_SECONDS,
  PHASE,
  band,
  cinematicReduced,
  cinematicSeconds,
  cinematicTime,
  smooth,
} from "./cinematic";

/**
 * The water for the play experience: one rising sheet with a foamy crest, a
 * ripple pool at its feet, mist behind it and ballistic droplets. Everything is
 * procedural and driven from the shared cinematic clock — no physics engine and
 * no per-frame allocations.
 */

const SHEET_HEIGHT = 1.15;

const sheetVertex = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.x += sin(uv.y * 9.0 + uTime * 1.6) * 0.014 * uv.y;
    p.z += cos(uv.x * 6.0 + uTime * 1.1) * 0.03;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const sheetFragment = /* glsl */ `
  uniform float uTime;
  uniform float uRise;
  uniform float uSplash;
  uniform float uFade;
  varying vec2 vUv;

  void main() {
    float crest =
      uRise +
      (0.028 * sin(vUv.x * 21.0 + uTime * 2.1) +
       0.018 * sin(vUv.x * 37.0 - uTime * 1.4)) * uRise;
    if (vUv.y > crest) discard;

    float depth = crest - vUv.y;
    vec3 deep = vec3(0.055, 0.185, 0.215);
    vec3 shallow = vec3(0.36, 0.63, 0.66);
    vec3 colour = mix(shallow, deep, smoothstep(0.0, 0.55, depth));

    float foam = smoothstep(0.055, 0.0, depth) * (0.55 + 0.45 * uSplash);
    colour = mix(colour, vec3(0.96, 0.985, 0.985), clamp(foam, 0.0, 1.0));

    float alpha = uFade * smoothstep(0.0, 0.1, depth) * (0.6 + 0.3 * (1.0 - depth));
    gl_FragColor = vec4(colour, alpha);
  }
`;

const rippleVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const rippleFragment = /* glsl */ `
  uniform float uTime;
  uniform float uFade;
  uniform float uCount;
  uniform vec3 uEmit;
  varying vec2 vUv;

  void main() {
    float rings = 0.0;
    for (int i = 0; i < 3; i++) {
      if (float(i) >= uCount) break;
      vec2 centre = vec2(uEmit[i], 0.5);
      float radius = length((vUv - centre) * vec2(1.0, 1.9));
      float wave = sin(radius * 42.0 - uTime * 8.0) * 0.5 + 0.5;
      rings += wave * (1.0 - smoothstep(0.02, 0.34, radius));
    }
    rings /= max(1.0, uCount);
    gl_FragColor = vec4(vec3(0.74, 0.87, 0.89), rings * uFade * 0.4);
  }
`;

const mistVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const mistFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float d = length((vUv - 0.5) * vec2(1.0, 1.5));
    float alpha = smoothstep(0.5, 0.04, d) * uOpacity;
    gl_FragColor = vec4(vec3(0.94, 0.975, 0.98), alpha);
  }
`;

const dropVertex = /* glsl */ `
  uniform float uTime;
  uniform float uGround;
  attribute vec3 aVelocity;
  attribute float aSize;
  varying float vAlpha;

  void main() {
    float t = max(uTime, 0.0);
    vec3 p = position + aVelocity * t;
    p.y -= 3.4 * t * t;
    float airborne = smoothstep(uGround - 0.01, uGround + 0.03, p.y);
    vAlpha = smoothstep(0.0, 0.06, t) * airborne * (1.0 - smoothstep(0.5, 0.95, uTime));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * 900.0 / max(0.35, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const dropFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float edge = smoothstep(0.5, 0.3, d);
    gl_FragColor = vec4(vec3(0.94, 0.985, 0.99), vAlpha * edge * 0.9);
  }
`;

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function qualityTier() {
  if (typeof window === "undefined") return "medium";
  const area = window.innerWidth * window.innerHeight;
  if (window.innerWidth < 720 || area < 520_000) return "low";
  if (area > 1_400_000 && window.devicePixelRatio > 1) return "high";
  return "medium";
}

interface WaterExperienceProps {
  /** World x of each board, where the splash originates. */
  emitters: number[];
  /** The floor line the boards stand on. */
  groundY: number;
  /** Width the water should span. */
  width: number;
}

export function WaterExperience({ emitters, groundY, width }: WaterExperienceProps) {
  const groupRef = useRef<THREE.Group>(null);
  const sheetRef = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const mistRef = useRef<THREE.Mesh>(null);
  const dropsRef = useRef<THREE.Points>(null);

  const emitterKey = emitters.join(",");
  const tier = useMemo(() => qualityTier(), []);

  const sheetMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sheetVertex,
        fragmentShader: sheetFragment,
        uniforms: {
          uTime: { value: 0 },
          uRise: { value: 0 },
          uSplash: { value: 0 },
          uFade: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const rippleMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: rippleVertex,
        fragmentShader: rippleFragment,
        uniforms: {
          uTime: { value: 0 },
          uFade: { value: 0 },
          uCount: { value: 0 },
          uEmit: { value: new THREE.Vector3(0.5, 0.5, 0.5) },
        },
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const mistMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: mistVertex,
        fragmentShader: mistFragment,
        uniforms: { uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const dropMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dropVertex,
        fragmentShader: dropFragment,
        uniforms: { uTime: { value: 0 }, uGround: { value: groundY } },
        transparent: true,
        depthWrite: false,
      }),
    [groundY],
  );

  const dropGeometry = useMemo(() => {
    const count = tier === "high" ? 540 : tier === "medium" ? 320 : 150;
    const random = mulberry32(20261025);
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let index = 0; index < count; index += 1) {
      const emitter = emitters[index % Math.max(1, emitters.length)] ?? 0;
      const angle = random() * Math.PI * 2;
      const spread = 0.1 + random() * 0.16;

      positions[index * 3] = emitter + Math.cos(angle) * spread;
      positions[index * 3 + 1] = groundY + 0.03 + random() * 0.05;
      positions[index * 3 + 2] = Math.sin(angle) * spread * 0.6;

      velocities[index * 3] = Math.cos(angle) * (0.22 + random() * 0.6);
      velocities[index * 3 + 1] = 1.3 + random() * 1.9;
      velocities[index * 3 + 2] = Math.sin(angle) * (0.12 + random() * 0.4);

      sizes[index] = 0.005 + random() * 0.014;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aVelocity", new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    return geometry;
  }, [emitters, groundY, tier, emitterKey]);

  // Emitter positions in ripple-plane UV space.
  useEffect(() => {
    const clamped = emitters.slice(0, 3);
    const uEmit = rippleMaterial.uniforms.uEmit.value as THREE.Vector3;
    uEmit.set(0.5, 0.5, 0.5);
    clamped.forEach((emitter, index) => {
      const value = width > 0 ? 0.5 + emitter / width : 0.5;
      uEmit.setComponent(index, Math.min(1, Math.max(0, value)));
    });
    rippleMaterial.uniforms.uCount.value = clamped.length;
  }, [emitters, emitterKey, rippleMaterial, width]);

  useEffect(() => {
    return () => {
      sheetMaterial.dispose();
      rippleMaterial.dispose();
      mistMaterial.dispose();
      dropMaterial.dispose();
      dropGeometry.dispose();
    };
  }, [sheetMaterial, rippleMaterial, mistMaterial, dropMaterial, dropGeometry]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    const t = cinematicTime();
    if (t === null) {
      group.visible = false;
      return;
    }
    group.visible = true;

    const reduced = cinematicReduced();
    const seconds = cinematicSeconds() ?? 0;
    const rise = reduced ? 0.4 : smooth(t, 0.13, 0.31);
    const drain = reduced ? 0 : smooth(t, 0.68, 0.9);
    const crest = Math.max(0, rise - drain) * 0.92;
    const splash = reduced ? 0 : band(t, 0.3, 0.8, 0.06);
    const fade = reduced ? band(t, 0.08, 0.94, 0.16) : band(t, 0.12, 1, 0.06);

    sheetMaterial.uniforms.uTime.value = seconds;
    sheetMaterial.uniforms.uRise.value = crest;
    sheetMaterial.uniforms.uSplash.value = splash;
    sheetMaterial.uniforms.uFade.value = fade;

    rippleMaterial.uniforms.uTime.value = seconds;
    rippleMaterial.uniforms.uFade.value = reduced ? 0 : rise * (1 - drain);
    mistMaterial.uniforms.uOpacity.value = splash * 0.16;

    const dropTime = reduced ? 0 : seconds - PHASE.approachEnd * CINEMATIC_SECONDS;
    dropMaterial.uniforms.uTime.value = Math.max(0, dropTime);
    if (dropsRef.current) dropsRef.current.visible = !reduced && splash > 0 && dropTime < 1.1;
    if (mistRef.current) mistRef.current.visible = !reduced && splash > 0.02;
    if (rippleRef.current) rippleRef.current.visible = rise > 0.01;
    if (sheetRef.current) sheetRef.current.visible = crest > 0.005;
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh
        ref={sheetRef}
        position={[0, groundY + SHEET_HEIGHT / 2, -0.02]}
        scale={[width, SHEET_HEIGHT, 1]}
        material={sheetMaterial}
        renderOrder={2}
      >
        <planeGeometry args={[1, 1, 64, 24]} />
      </mesh>

      <mesh
        ref={rippleRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, groundY + 0.004, 0]}
        scale={[width, Math.max(0.9, width * 0.45), 1]}
        material={rippleMaterial}
        renderOrder={1}
      >
        <planeGeometry args={[1, 1, 1, 1]} />
      </mesh>

      <mesh
        ref={mistRef}
        position={[0, groundY + SHEET_HEIGHT * 0.62, -0.4]}
        scale={[width * 1.05, SHEET_HEIGHT * 1.1, 1]}
        material={mistMaterial}
        renderOrder={0}
      >
        <planeGeometry args={[1, 1, 1, 1]} />
      </mesh>

      <points ref={dropsRef} geometry={dropGeometry} material={dropMaterial} renderOrder={3} />
    </group>
  );
}
