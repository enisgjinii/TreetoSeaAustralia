"use client";

import { useEffect, useImperativeHandle, useMemo, useRef, type Ref } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { OCEAN_GLSL, SHORE_Z } from "./ocean";
import { ramp } from "./cinematic";

/**
 * Everything that is not the board during the ocean journey: a sky, a stretch of
 * wet sand, a Gerstner sea that shoals toward the beach, and the splash the
 * board makes where it meets the water. All of it is procedural and driven from
 * one frame description, so it is cheap to keep mounted and free while idle.
 */

export interface WorldFrame {
  /** Overall presence of the coast, 0 (studio) to 1 (fully ocean). */
  mix: number;
  /** Time driving the swell, in seconds. */
  time: number;
  sun: number;
  boardX: number;
  boardZ: number;
  /** Unit heading of the board's nose in the xz plane. */
  headX: number;
  headZ: number;
  halfLength: number;
  halfWidth: number;
  /** Surface height under the board, for the splash. */
  waterY: number;
  /** 0 until the board is in the water, then 1. */
  floating: number;
  /** Seconds since the board touched the water, negative before. */
  impactAge: number;
  glide: number;
  feetX: number;
  feetZ: number;
  feetOn: number;
}

export interface WorldApi {
  update: (frame: WorldFrame) => void;
  hide: () => void;
}

export const SUN_DIRECTION = new THREE.Vector3(-0.32, 0.4, -0.86).normalize();

const noiseChunk = /* glsl */ `
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }
`;

const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFragment = /* glsl */ `
  uniform float uMix;
  uniform float uTime;
  uniform vec3 uSun;
  varying vec3 vDir;
  ${OCEAN_GLSL}
  ${noiseChunk}

  void main() {
    vec3 dir = normalize(vDir);
    vec3 col = skyColour(dir, uSun);
    float cloud = fbm(dir.xz / (dir.y + 0.3) * 1.6 + uTime * 0.01);
    col = mix(col, vec3(1.0), smoothstep(0.55, 0.88, cloud) * 0.42 * smoothstep(0.03, 0.3, dir.y));
    gl_FragColor = vec4(col, uMix);
  }
`;

const sandVertex = /* glsl */ `
  varying vec3 vWorld;
  ${OCEAN_GLSL}
  void main() {
    vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
    wp.y = terrainY(wp.z);
    vWorld = wp;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

const sandFragment = /* glsl */ `
  uniform float uMix;
  uniform float uTime;
  uniform vec3 uSun;
  varying vec3 vWorld;
  ${OCEAN_GLSL}
  ${noiseChunk}

  void main() {
    float slope = vWorld.z > SHORE_Z ? 0.045 : 0.085;
    vec3 n = normalize(vec3(0.0, 1.0, -slope));
    float grain = fbm(vWorld.xz * 2.6);
    float ripple = sin(vWorld.z * 7.0 + grain * 6.0) * 0.5 + 0.5;
    float above = vWorld.y + 0.07 * sin(uTime * 0.75 - vWorld.z * 0.35);
    float wet = 1.0 - smoothstep(0.0, 0.7, above);
    vec3 dry = vec3(0.78, 0.74, 0.6);
    vec3 damp = vec3(0.5, 0.45, 0.36);
    vec3 col = mix(dry, damp, wet) * (0.9 + 0.2 * grain) * (0.96 + 0.06 * ripple);
    float light = 0.5 + 0.55 * max(dot(n, uSun), 0.0);
    col *= light;
    col = haze(col, distance(cameraPosition, vWorld));
    gl_FragColor = vec4(col, uMix);
  }
`;

const seaVertex = /* glsl */ `
  uniform float uTime;
  uniform vec4 uBoard;
  uniform vec2 uHalf;
  uniform vec3 uRip;
  uniform vec3 uFeet;
  varying vec3 vWorld;
  varying vec3 vN;
  varying float vCrest;
  ${OCEAN_GLSL}

  float disturbance(vec2 p) {
    vec2 q = p - uBoard.xy;
    vec2 head = uBoard.zw;
    float u = dot(q, head);
    float v = dot(q, vec2(-head.y, head.x));
    float e = length(vec2(u / uHalf.x, v / uHalf.y));
    float d = (e - 1.0) * uHalf.y;
    float h = 0.0;
    float age = uRip.x;
    if (age >= 0.0) {
      float front = age * 1.35;
      float inside = smoothstep(front, front - 0.7, d) * smoothstep(-0.12, 0.05, d);
      h += 0.011 * sin(d * 15.0 - age * 17.0) * inside * exp(-max(d, 0.0) * 0.85)
        * exp(-age * 0.8) * smoothstep(0.0, 0.12, age);
    }
    h += 0.006 * uRip.z * sin(d * 18.0 - uTime * 5.0) * exp(-max(d, 0.0) * 2.6)
      * smoothstep(-0.05, 0.25, d);
    float fd = length(p - uFeet.xy);
    h += 0.011 * uFeet.z * sin(fd * 20.0 - uTime * 6.0) * exp(-fd * 1.8) * smoothstep(0.0, 0.25, fd);
    return h;
  }

  void main() {
    vec2 p = (modelMatrix * vec4(position, 1.0)).xz;
    float far = smoothstep(52.0, 110.0, length(p - cameraPosition.xz));
    float keep = 1.0 - far;

    vec2 pull;
    vec4 sw = swell(p, uTime, pull);
    float e = 0.05;
    float r0 = disturbance(p);
    float rx = disturbance(p + vec2(e, 0.0));
    float rz = disturbance(p + vec2(0.0, e));

    vec3 world = vec3(p.x, 0.0, p.y);
    world.xz += pull * shoal(p.y) * keep * 0.8;
    world.y = sw.x * keep + r0;
    vWorld = world;
    vN = normalize(vec3(-(sw.y * keep + (rx - r0) / e), 1.0, -(sw.z * keep + (rz - r0) / e)));
    vCrest = clamp(sw.x / (0.27 * shoal(p.y) + 0.001), -1.0, 1.0);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

const seaFragment = /* glsl */ `
  uniform float uMix;
  uniform float uTime;
  uniform vec3 uSun;
  uniform vec4 uBoard;
  uniform vec2 uHalf;
  uniform vec3 uRip;
  varying vec3 vWorld;
  varying vec3 vN;
  varying float vCrest;
  ${OCEAN_GLSL}
  ${noiseChunk}

  vec2 ripples(vec2 p, float t) {
    // Two scrolling wind-ripple layers; returns a slope, not a height.
    vec2 g = vec2(0.0);
    float e = 0.04;
    vec2 q1 = p * vec2(2.6, 4.2) + vec2(t * 0.09, t * 0.31);
    float a = vnoise(q1);
    g += vec2(vnoise(q1 + vec2(e, 0.0)) - a, vnoise(q1 + vec2(0.0, e)) - a) / e * 0.05;
    vec2 q2 = p * vec2(7.5, 11.0) - vec2(t * 0.17, t * 0.52);
    float b = vnoise(q2);
    g += vec2(vnoise(q2 + vec2(e, 0.0)) - b, vnoise(q2 + vec2(0.0, e)) - b) / e * 0.022;
    vec2 q3 = p * 23.0 + vec2(t * 0.4, -t * 0.7);
    float c = vnoise(q3);
    g += vec2(vnoise(q3 + vec2(e, 0.0)) - c, vnoise(q3 + vec2(0.0, e)) - c) / e * 0.008;
    return g;
  }

  void main() {
    vec3 toCam = cameraPosition - vWorld;
    float dist = length(toCam);
    vec3 V = toCam / dist;
    float far = smoothstep(30.0, 140.0, dist);

    vec2 dp = vWorld.xz;
    vec2 slope = ripples(dp, uTime) * (1.0 - far * 0.85);
    vec3 N = normalize(mix(vN, vec3(0.0, 1.0, 0.0), far * 0.92) + vec3(slope.x, 0.0, slope.y));

    float depth = vWorld.y - terrainY(vWorld.z);
    float wash = 0.07 * sin(uTime * 0.7 - vWorld.z * 0.33) * (1.0 - smoothstep(0.0, 0.8, depth));
    float shown = depth + wash;
    if (shown < -0.01) discard;
    float edge = smoothstep(0.0, 0.05, shown);

    // Reflection: Schlick fresnel against the real sky, with the sun's glitter line.
    float cosv = clamp(dot(N, V), 0.0, 1.0);
    float fres = 0.02 + 0.98 * pow(1.0 - cosv, 5.0);
    vec3 R = reflect(-V, N);
    R.y = max(R.y, 0.02);
    vec3 sky = skyColour(R, uSun);
    float sd = max(dot(R, uSun), 0.0);
    float glint = 0.35 + 1.1 * vnoise(dp * 18.0 + vec2(uTime * 0.6, -uTime * 0.4));
    vec3 sunSpec = vec3(1.0, 0.9, 0.72) * (pow(sd, 900.0) * 14.0 + pow(sd, 160.0) * 0.6 + pow(sd, 14.0) * 0.03) * glint;

    // Body colour: light absorbed by depth (red goes first), scattered back as turquoise.
    vec3 absorb = vec3(0.62, 0.11, 0.07);
    vec3 scatter = mix(vec3(0.07, 0.43, 0.46), vec3(0.015, 0.16, 0.30), smoothstep(0.2, 6.0, depth));
    float daylight = 0.55 + 0.45 * clamp(uSun.y * 2.0, 0.0, 1.0);
    vec3 bed = vec3(0.42, 0.42, 0.36) * exp(-absorb * max(depth, 0.0) * 1.4);
    float seen = exp(-max(depth, 0.0) * 1.9);
    vec3 body = scatter * daylight + bed * seen * 0.7;

    // Light travelling through a wave crest toward a low sun glows green-blue.
    vec3 sunFlat = normalize(vec3(uSun.x, 0.0, uSun.z));
    float through = pow(max(dot(-V, vec3(sunFlat.x, 0.0, sunFlat.z)) * 0.5 + 0.5, 0.0), 3.0);
    body += vec3(0.05, 0.34, 0.30) * smoothstep(0.1, 1.0, vCrest) * through * 0.55;

    vec3 colour = mix(body, sky, clamp(fres, 0.0, 1.0)) + min(sunSpec, vec3(1.1)) * (0.25 + 0.5 * fres);
    float alpha = clamp(1.0 - exp(-max(depth, 0.0) * 2.4 - 0.25), 0.3, 1.0) * edge;
    alpha = max(alpha, fres);

    // Foam: thin, broken lace instead of paint.
    float lace = fbm(dp * 9.0 + vec2(uTime * 0.12, 0.0));
    float fine = vnoise(dp * 34.0 + uTime * 0.2);
    float lacy = smoothstep(0.5, 0.8, lace * 0.75 + fine * 0.35);
    float shoreBand = smoothstep(0.2, 0.0, shown) + 0.5 * smoothstep(0.1, 0.0, abs(shown - 0.28 - 0.1 * sin(uTime * 0.75 - vWorld.z * 0.33)));
    float shore = shoreBand * lacy;
    float crest = smoothstep(0.82, 1.0, vCrest) * (1.0 - smoothstep(0.5, 1.5, depth)) * lacy * 0.35;

    vec2 q = dp - uBoard.xy;
    vec2 head = uBoard.zw;
    float u = dot(q, head);
    float v = dot(q, vec2(-head.y, head.x));
    float e = length(vec2(u / uHalf.x, v / uHalf.y));
    float d = (e - 1.0) * uHalf.y;
    float rail = smoothstep(0.1, 0.0, d) * step(-0.03, d) * uRip.z * (0.5 + 0.5 * lacy);
    float behind = -u - uHalf.x;
    float wake = smoothstep(0.0, 0.3, behind) * exp(-max(behind, 0.0) * 0.8)
      * smoothstep(uHalf.y * (1.0 + behind * 0.15), 0.0, abs(v)) * uRip.y * lacy * 0.55;

    // The board shades the water beneath it, softly, away from the sun.
    vec2 sq = q + sunFlat.xz * 0.14;
    float su = dot(sq, head);
    float sv = dot(sq, vec2(-head.y, head.x));
    float shade = (1.0 - smoothstep(0.55, 1.25, length(vec2(su / uHalf.x, sv / uHalf.y)))) * uRip.z;
    colour *= 1.0 - 0.38 * shade * (1.0 - fres);

    float foam = clamp(max(max(shore, crest), max(rail, wake)), 0.0, 1.0);
    vec3 foamColour = vec3(0.93, 0.96, 0.96) * (0.8 + 0.2 * daylight);
    colour = mix(colour, foamColour, foam * 0.92);
    alpha = max(alpha, foam * 0.9 * edge);

    colour = haze(colour, dist);
    alpha = mix(alpha, 1.0, far);
    gl_FragColor = vec4(colour, alpha * uMix);
  }
`;

type Tier = "low" | "medium" | "high";

function qualityTier(): Tier {
  if (typeof window === "undefined") return "medium";
  const area = window.innerWidth * window.innerHeight;
  if (window.innerWidth < 720 || area < 520_000) return "low";
  if (area > 1_400_000 && window.devicePixelRatio > 1) return "high";
  return "medium";
}

const TIER = {
  low: { ring: [72, 56] },
  medium: { ring: [112, 84] },
  high: { ring: [160, 120] },
} as const;

/** The sea is a disc around the action, ringed by a flat far field out to the horizon. */
const SEA_CENTRE_Z = SHORE_Z - 2;
const NEAR_RADIUS = 46;

interface OceanWorldProps {
  apiRef: Ref<WorldApi>;
}

export function OceanWorld({ apiRef }: OceanWorldProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  const groupRef = useRef<THREE.Group>(null);
  const skyRef = useRef<THREE.Mesh>(null);
  const sandRef = useRef<THREE.Mesh>(null);
  const nearRef = useRef<THREE.Mesh>(null);
  const farRef = useRef<THREE.Mesh>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);

  const tier = useMemo(() => qualityTier(), []);
  const settings = TIER[tier];

  const shared = useMemo(
    () => ({
      uMix: { value: 0 },
      uTime: { value: 0 },
      uSun: { value: SUN_DIRECTION.clone() },
    }),
    [],
  );

  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        uniforms: { ...shared },
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
      }),
    [shared],
  );

  const sandMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sandVertex,
        fragmentShader: sandFragment,
        uniforms: { ...shared },
        transparent: true,
      }),
    [shared],
  );

  const seaUniforms = useMemo(
    () => ({
      ...shared,
      uBoard: { value: new THREE.Vector4(0, 0, 0, -1) },
      uHalf: { value: new THREE.Vector2(1, 0.25) },
      uRip: { value: new THREE.Vector3(-1, 0, 0) },
      uFeet: { value: new THREE.Vector3(0, 0, 0) },
    }),
    [shared],
  );

  const seaMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: seaVertex,
        fragmentShader: seaFragment,
        uniforms: seaUniforms,
        transparent: true,
        depthWrite: false,
      }),
    [seaUniforms],
  );

  const nearGeometry = useMemo(() => {
    const geometry = new THREE.RingGeometry(0.01, NEAR_RADIUS, settings.ring[0], settings.ring[1]);
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  }, [settings.ring]);

  const farGeometry = useMemo(() => {
    const geometry = new THREE.RingGeometry(NEAR_RADIUS - 0.4, 2600, 96, 18);
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  }, []);

  const sandGeometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(170, 92, 150, 90);
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  }, []);

  useEffect(
    () => () => {
      [skyMaterial, sandMaterial, seaMaterial].forEach((material) => material.dispose());
      [nearGeometry, farGeometry, sandGeometry].forEach((geometry) => geometry.dispose());
    },
    [skyMaterial, sandMaterial, seaMaterial, nearGeometry, farGeometry, sandGeometry],
  );

  // Compile every program once while hidden, so the first play never hitches.
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const shown = group.visible;
    const children = group.children.map((child) => child.visible);
    group.visible = true;
    group.children.forEach((child) => {
      child.visible = true;
    });
    try {
      gl.compile(scene, camera);
    } catch {
      // Compilation is an optimisation; the first real frame will report problems.
    } finally {
      group.children.forEach((child, index) => {
        child.visible = children[index];
      });
      group.visible = shown;
    }
  }, [gl, scene, camera]);

  useImperativeHandle(
    apiRef,
    () => ({
      hide: () => {
        if (groupRef.current) groupRef.current.visible = false;
        if (sunRef.current) sunRef.current.intensity = 0;
      },
      update: (frame) => {
        const group = groupRef.current;
        if (!group) return;
        group.visible = frame.mix > 0.002;
        if (!group.visible) return;

        shared.uMix.value = frame.mix;
        shared.uTime.value = frame.time;

        const sky = skyRef.current;
        if (sky) {
          sky.position.copy(camera.position);
          sky.scale.setScalar(Math.min(camera.far * 0.45, 1400));
        }

        const board = seaUniforms.uBoard.value as THREE.Vector4;
        board.set(frame.boardX, frame.boardZ, frame.headX, frame.headZ);
        (seaUniforms.uHalf.value as THREE.Vector2).set(
          Math.max(0.2, frame.halfLength * 0.94),
          Math.max(0.08, frame.halfWidth * 0.92),
        );
        (seaUniforms.uRip.value as THREE.Vector3).set(frame.impactAge, frame.glide, frame.floating);
        (seaUniforms.uFeet.value as THREE.Vector3).set(frame.feetX, frame.feetZ, frame.feetOn);

        if (nearRef.current) nearRef.current.position.set(0, 0, SEA_CENTRE_Z);
        if (farRef.current) farRef.current.position.set(0, 0, SEA_CENTRE_Z);

        if (sunRef.current) sunRef.current.intensity = 2.4 * frame.sun;
      },
    }),
    [camera, seaUniforms, shared],
  );

  return (
    <>
      <directionalLight
        ref={sunRef}
        position={[SUN_DIRECTION.x * 30, SUN_DIRECTION.y * 30, SUN_DIRECTION.z * 30]}
        color="#ffe9cc"
        intensity={0}
      />
      <group ref={groupRef} visible={false}>
        <mesh ref={skyRef} material={skyMaterial} renderOrder={-3} frustumCulled={false}>
          <sphereGeometry args={[1, 40, 24]} />
        </mesh>
        <mesh
          ref={sandRef}
          geometry={sandGeometry}
          material={sandMaterial}
          position={[0, 0, SHORE_Z]}
          renderOrder={-2}
          frustumCulled={false}
        />
        <mesh
          ref={nearRef}
          geometry={nearGeometry}
          material={seaMaterial}
          renderOrder={-1}
          frustumCulled={false}
        />
        <mesh
          ref={farRef}
          geometry={farGeometry}
          material={seaMaterial}
          renderOrder={-1}
          frustumCulled={false}
        />
      </group>
    </>
  );
}
