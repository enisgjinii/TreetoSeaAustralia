/**
 * The sea and shore, defined once. The wave table and the beach profile exist as
 * plain numbers here, and the same numbers are written into the shaders, so the
 * board floats on exactly the surface the GPU draws.
 */

/** Where the water meets the sand along z. Land is behind (+z), sea ahead (-z). */
export const SHORE_Z = -1;
const LAND_SLOPE = 0.045;
const SEA_SLOPE = 0.085;
const FLOOR = -6;

interface Wave {
  dx: number;
  dz: number;
  length: number;
  amp: number;
  steep: number;
}

/** Swell rolling in toward the beach (+z), from long and lazy to short and fine. */
const WAVES: Wave[] = [
  { dx: 0.12, dz: 1, length: 14, amp: 0.13, steep: 0.35 },
  { dx: -0.32, dz: 0.95, length: 8.2, amp: 0.08, steep: 0.4 },
  { dx: 0.5, dz: 0.86, length: 4.6, amp: 0.042, steep: 0.45 },
  { dx: 0.04, dz: 1, length: 2.4, amp: 0.018, steep: 0.5 },
].map((wave) => {
  const norm = Math.hypot(wave.dx, wave.dz);
  return { ...wave, dx: wave.dx / norm, dz: wave.dz / norm };
});

const GRAVITY = 9.81;

export function terrainY(z: number) {
  const u = z - SHORE_Z;
  return u > 0 ? LAND_SLOPE * u : Math.max(FLOOR, SEA_SLOPE * u);
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Waves shoal: gentle in the shallows, full swell once the water deepens. */
export function shoal(z: number) {
  return 0.2 + 0.8 * smoothstep(0, 1.2, -terrainY(z));
}

/** Height of the sea surface at a point, in metres above the still level. */
export function seaHeight(x: number, z: number, time: number) {
  let h = 0;
  for (const wave of WAVES) {
    const k = (Math.PI * 2) / wave.length;
    const omega = Math.sqrt(GRAVITY * k);
    h += wave.amp * Math.sin(k * (wave.dx * x + wave.dz * z) - omega * time);
  }
  return h * shoal(z);
}

const num = (value: number) => value.toFixed(5);

const glslWaves = WAVES.map((wave) => {
  const k = (Math.PI * 2) / wave.length;
  const omega = Math.sqrt(GRAVITY * k);
  return `vec4(${num(wave.dx)}, ${num(wave.dz)}, ${num(k)}, ${num(omega)})`;
}).join(",\n    ");

const glslAmps = WAVES.map((wave) => `vec2(${num(wave.amp)}, ${num(wave.steep)})`).join(", ");

/** Shared GLSL: terrain profile, swell, haze and a procedural sky. */
export const OCEAN_GLSL = /* glsl */ `
  const float SHORE_Z = ${num(SHORE_Z)};

  float terrainY(float z) {
    float u = z - SHORE_Z;
    return u > 0.0 ? ${num(LAND_SLOPE)} * u : max(${num(FLOOR)}, ${num(SEA_SLOPE)} * u);
  }

  float shoal(float z) {
    return 0.2 + 0.8 * smoothstep(0.0, 1.2, -terrainY(z));
  }

  const vec4 WAVE[4] = vec4[4](
    ${glslWaves}
  );
  const vec2 WAVE_AMP[4] = vec2[4](${glslAmps});

  /** Height in .x, slope (dh/dx, dh/dz) in .yz, plus the horizontal pull in .w for foam. */
  vec4 swell(vec2 p, float t, out vec2 pull) {
    float h = 0.0;
    vec2 g = vec2(0.0);
    float crest = 0.0;
    pull = vec2(0.0);
    for (int i = 0; i < 4; i++) {
      vec4 w = WAVE[i];
      float phase = w.z * dot(w.xy, p) - w.w * t;
      float s = sin(phase);
      float c = cos(phase);
      float a = WAVE_AMP[i].x;
      h += a * s;
      g += a * w.z * w.xy * c;
      pull += WAVE_AMP[i].y * a * w.xy * c;
      crest += a * s;
    }
    float f = shoal(p.y);
    return vec4(h * f, g * f, crest * f);
  }

  vec3 skyColour(vec3 dir, vec3 sun) {
    float up = clamp(dir.y, 0.0, 1.0);
    vec3 horizon = vec3(0.74, 0.84, 0.92);
    vec3 mid = vec3(0.36, 0.58, 0.86);
    vec3 zenith = vec3(0.13, 0.32, 0.70);
    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.28, up));
    col = mix(col, zenith, smoothstep(0.2, 0.95, up));
    float glow = max(dot(dir, sun), 0.0);
    col += vec3(1.0, 0.82, 0.58) * (pow(glow, 5.0) * 0.18 + pow(glow, 40.0) * 0.35 + pow(glow, 700.0) * 3.0);
    // A warm band right on the horizon, as a low sun scatters through thicker air.
    col += vec3(0.18, 0.1, 0.03) * smoothstep(0.16, 0.0, up) * (0.4 + 0.6 * pow(glow, 2.0));
    return col;
  }

  vec3 haze(vec3 colour, float dist) {
    float f = 1.0 - exp(-dist * 0.0036);
    return mix(colour, vec3(0.74, 0.84, 0.92), clamp(f, 0.0, 0.85));
  }
`;
