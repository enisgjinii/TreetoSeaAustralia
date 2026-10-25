import * as THREE from "three";
import type { TimberId, TimberPreset } from "@/features/surfboard/types";
import { TIMBER_PRESETS } from "@/features/surfboard/presets/timbers";
import { clamp } from "@/lib/utils";

const TEXTURE_WIDTH = 1024;
const TEXTURE_HEIGHT = 2048;
const cache = new Map<TimberId, WoodTextureSet>();
const swatchCache = new Map<TimberId, string>();

export interface WoodTextureSet {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  colorCanvas: HTMLCanvasElement;
  bumpCanvas: HTMLCanvasElement;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string) {
  const value = hex.replace("#", "");
  const bigint = parseInt(
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value,
    16,
  );
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function rgba(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mix(a: string, b: string, t: number) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca.r + (cb.r - ca.r) * t);
  const g = Math.round(ca.g + (cb.g - ca.g) * t);
  const bl = Math.round(ca.b + (cb.b - ca.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function drawWood(canvas: HTMLCanvasElement, timber: TimberPreset) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const random = mulberry32(timber.id === "natural" ? 113 : timber.id === "cedar" ? 427 : 911);
  const half = W / 2;

  ctx.fillStyle = mix(timber.base, timber.dark, 0.14);
  ctx.fillRect(0, 0, W, H);

  // Broad tonal figure across the width.
  for (let x = 0; x < W; x += 1) {
    const u = x / W;
    const wave =
      Math.sin(u * Math.PI * 3.1 + 0.7) * 0.35 +
      Math.sin(u * Math.PI * 7.3 + 2.1) * 0.18 +
      Math.sin(u * Math.PI * 1.4 + 4.2) * 0.45;
    const t = clamp(0.5 + wave * 0.5, 0, 1);
    ctx.fillStyle = mix(timber.dark, timber.light, t * 0.72 + 0.08);
    ctx.globalAlpha = 0.24;
    ctx.fillRect(x, 0, 1, H);
  }
  ctx.globalAlpha = 1;

  // Bookmatched cathedral figure — nested arcs that bow out from the seam.
  for (let group = 0; group < 4; group += 1) {
    const peak = H * (0.28 + random() * 0.44);
    const bow = 0.35 + random() * 0.85;
    const lines = 9 + Math.floor(random() * 7);
    const spacing = 6 + random() * 7;
    const tone = random() > 0.5 ? timber.dark : timber.deep;
    for (let i = 0; i < lines; i += 1) {
      const base = 10 + i * spacing;
      const width = 2.2 + random() * 5.2;
      const alpha = (0.16 + random() * 0.2) * timber.grainContrast;
      const curve = (y: number) => {
        const t = clamp((y - peak) / (H * 0.9) + 0.5, 0, 1);
        const arc = Math.sin(t * Math.PI) ** 1.35;
        return base * (1 + bow * arc);
      };
      const path = () => {
        ctx.beginPath();
        for (let y = -20; y <= H + 20; y += 10) {
          const x = half + curve(y) + Math.sin(y * 0.006 + i) * 1.6;
          if (y === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };
      path();
      ctx.strokeStyle = rgba(tone, alpha);
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.save();
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
      path();
      ctx.stroke();
      ctx.restore();
    }

    // A soft tonal band inside the group.
    const bandBase = 18 + random() * 60;
    const bandWidth = 40 + random() * 70;
    ctx.beginPath();
    for (let y = -20; y <= H + 20; y += 10) {
      const t = clamp((y - peak) / (H * 0.9) + 0.5, 0, 1);
      const x = half + bandBase * (1 + bow * Math.sin(t * Math.PI) ** 1.35);
      if (y === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(timber.dark, 0.1 + random() * 0.08);
    ctx.lineWidth = bandWidth;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.stroke();
    ctx.restore();
  }

  // Fine grain lines, mirrored around the centre seam.
  const grainCount = Math.max(140, Math.round(420 * (W / 1024)));
  for (let i = 0; i < grainCount; i += 1) {
    const base = 4 + random() * (half - 8);
    const width = 0.7 + random() ** 2 * 4.2;
    const alpha = (0.12 + random() * 0.36) * timber.grainContrast;
    const dark = random() > 0.18;
    const bow = 2 + random() * 34;
    const phase = random() * Math.PI * 2;
    const amp1 = 1.5 + random() * 7;
    const amp2 = 0.6 + random() * 3;
    const freq1 = 0.004 + random() * 0.012;
    const freq2 = 0.02 + random() * 0.04;
    const phase1 = random() * Math.PI * 2;
    const phase2 = random() * Math.PI * 2;
    const drift = (random() - 0.5) * 10;

    ctx.beginPath();
    for (let y = -20; y <= H + 20; y += 8) {
      const x =
        half +
        base +
        bow * Math.sin((y / H) * Math.PI + phase) +
        drift * (y / H) +
        Math.sin(y * freq1 + phase1) * amp1 +
        Math.sin(y * freq2 + phase2) * amp2;
      if (y === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(dark ? timber.dark : timber.light, alpha);
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.stroke();
    ctx.restore();
  }

  // A handful of confident dark grain lines.
  for (let i = 0; i < 26; i += 1) {
    const base = 8 + random() * (half - 16);
    const bow = 4 + random() * 28;
    const phase = random() * Math.PI * 2;
    const amp = 1 + random() * 5;
    const freq = 0.004 + random() * 0.012;
    ctx.beginPath();
    for (let y = -20; y <= H + 20; y += 8) {
      const x =
        half + base + bow * Math.sin((y / H) * Math.PI + phase) + Math.sin(y * freq + phase) * amp;
      if (y === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(timber.deep, 0.24 + random() * 0.24);
    ctx.lineWidth = 1.2 + random() * 2;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.stroke();
    ctx.restore();
  }

  // Fine pores and flecks.
  const poreCount = Math.max(400, Math.round(1700 * (W / 1024)));
  for (let i = 0; i < poreCount; i += 1) {
    const x = random() * W;
    const y = random() * H;
    const len = 1.5 + random() * 8;
    ctx.strokeStyle = rgba(random() > 0.35 ? timber.deep : timber.light, 0.06 + random() * 0.18);
    ctx.lineWidth = 0.5 + random() * 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (random() - 0.5) * 1.6, y + len);
    ctx.stroke();
  }

  // Soft sapwood light near the rails, with a dark rim to define the outline.
  const edgeGradient = ctx.createLinearGradient(0, 0, W, 0);
  edgeGradient.addColorStop(0, rgba(timber.deep, 0.24));
  edgeGradient.addColorStop(0.012, rgba(timber.deep, 0.06));
  edgeGradient.addColorStop(0.04, rgba(timber.light, 0.09));
  edgeGradient.addColorStop(0.085, rgba(timber.light, 0));
  edgeGradient.addColorStop(0.5, rgba(timber.light, 0));
  edgeGradient.addColorStop(0.915, rgba(timber.light, 0));
  edgeGradient.addColorStop(0.96, rgba(timber.light, 0.09));
  edgeGradient.addColorStop(0.988, rgba(timber.deep, 0.06));
  edgeGradient.addColorStop(1, rgba(timber.deep, 0.24));
  ctx.fillStyle = edgeGradient;
  ctx.fillRect(0, 0, W, H);

  // Longitudinal falloff so the nose and tail recede.
  const lengthGradient = ctx.createLinearGradient(0, 0, 0, H);
  lengthGradient.addColorStop(0, rgba(timber.deep, 0.16));
  lengthGradient.addColorStop(0.12, rgba(timber.deep, 0.02));
  lengthGradient.addColorStop(0.45, rgba(timber.light, 0.03));
  lengthGradient.addColorStop(0.62, rgba(timber.light, 0));
  lengthGradient.addColorStop(0.9, rgba(timber.deep, 0.04));
  lengthGradient.addColorStop(1, rgba(timber.deep, 0.18));
  ctx.fillStyle = lengthGradient;
  ctx.fillRect(0, 0, W, H);

  // Centre stringer.
  const stringerWidth = W * 0.016;
  const sx = W / 2 - stringerWidth / 2;
  const stringerGradient = ctx.createLinearGradient(sx, 0, sx + stringerWidth, 0);
  stringerGradient.addColorStop(0, timber.deep);
  stringerGradient.addColorStop(0.18, timber.stringer);
  stringerGradient.addColorStop(0.5, mix(timber.stringer, timber.dark, 0.25));
  stringerGradient.addColorStop(0.82, timber.stringer);
  stringerGradient.addColorStop(1, timber.deep);
  ctx.fillStyle = stringerGradient;
  ctx.fillRect(sx, 0, stringerWidth, H);

  // Stringer grain.
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, 0, stringerWidth, H);
  ctx.clip();
  for (let i = 0; i < 42; i += 1) {
    const x = sx + random() * stringerWidth;
    const amp = 0.5 + random() * 2;
    const freq = 0.004 + random() * 0.008;
    ctx.beginPath();
    for (let y = 0; y <= H; y += 10) {
      const xx = x + Math.sin(y * freq + random() * 6) * amp;
      if (y === 0) ctx.moveTo(xx, y);
      else ctx.lineTo(xx, y);
    }
    ctx.strokeStyle = rgba(timber.deep, 0.1 + random() * 0.18);
    ctx.lineWidth = 0.5 + random() * 1.2;
    ctx.stroke();
  }
  ctx.restore();

  // Pinstripes.
  ctx.fillStyle = rgba(timber.pinstripe, 0.55);
  ctx.fillRect(sx - 1.5, 0, 1, H);
  ctx.fillRect(sx + stringerWidth + 0.5, 0, 1, H);

  // Tail block.
  const tailHeight = H * 0.045;
  const tailY = H - tailHeight;
  const tailGradient = ctx.createLinearGradient(0, tailY, 0, H);
  tailGradient.addColorStop(0, rgba(timber.deep, 0.12));
  tailGradient.addColorStop(0.08, rgba(timber.deep, 0.72));
  tailGradient.addColorStop(1, rgba(timber.deep, 0.9));
  ctx.fillStyle = tailGradient;
  ctx.fillRect(0, tailY, W, tailHeight);
  ctx.fillStyle = rgba(timber.pinstripe, 0.35);
  ctx.fillRect(0, tailY, W, 1.5);

  // Tail block grain.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, tailY, W, tailHeight);
  ctx.clip();
  for (let i = 0; i < 60; i += 1) {
    const y = tailY + random() * tailHeight;
    ctx.strokeStyle = rgba(random() > 0.5 ? timber.deep : timber.light, 0.06 + random() * 0.14);
    ctx.lineWidth = 0.5 + random() * 1.6;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.007 + random() * 5) * 1.4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Nose cap — a whisper of lighter timber.
  const noseGradient = ctx.createLinearGradient(0, 0, 0, H * 0.025);
  noseGradient.addColorStop(0, rgba(timber.light, 0.14));
  noseGradient.addColorStop(1, rgba(timber.light, 0));
  ctx.fillStyle = noseGradient;
  ctx.fillRect(0, 0, W, H * 0.025);

  // A quiet concept signature in the tail block.
  ctx.save();
  ctx.translate(W / 2, H - tailHeight * 0.34);
  ctx.fillStyle = rgba("#f4e7d2", 0.22);
  ctx.font = "500 11px 'Geist', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.letterSpacing = "4px";
  ctx.fillText("ANEN · CONCEPT", 0, 0);
  ctx.restore();
}

function buildBumpCanvas(colorCanvas: HTMLCanvasElement) {
  const bump = document.createElement("canvas");
  bump.width = colorCanvas.width;
  bump.height = colorCanvas.height;
  const ctx = bump.getContext("2d");
  if (!ctx) return bump;
  ctx.drawImage(colorCanvas, 0, 0);
  const image = ctx.getImageData(0, 0, bump.width, bump.height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const l = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
    const v = Math.round(128 + (l - 0.5) * 90);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return bump;
}

export function getWoodTexture(timberId: TimberId): WoodTextureSet {
  const cached = cache.get(timberId);
  if (cached) return cached;
  const timber = TIMBER_PRESETS[timberId];
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = TEXTURE_WIDTH;
  colorCanvas.height = TEXTURE_HEIGHT;
  drawWood(colorCanvas, timber);
  const bumpCanvas = buildBumpCanvas(colorCanvas);

  const color = new THREE.CanvasTexture(colorCanvas);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = THREE.ClampToEdgeWrapping;
  color.wrapT = THREE.ClampToEdgeWrapping;
  color.anisotropy = 8;
  color.minFilter = THREE.LinearMipmapLinearFilter;
  color.magFilter = THREE.LinearFilter;
  color.generateMipmaps = true;
  color.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.ClampToEdgeWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.anisotropy = 4;
  bump.minFilter = THREE.LinearMipmapLinearFilter;
  bump.magFilter = THREE.LinearFilter;
  bump.needsUpdate = true;

  const set = { color, bump, colorCanvas, bumpCanvas };
  cache.set(timberId, set);
  return set;
}

export function getWoodSwatch(timberId: TimberId) {
  const cached = swatchCache.get(timberId);
  if (cached) return cached;
  const timber = TIMBER_PRESETS[timberId];
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 280;
  drawWood(canvas, timber);
  const swatch = canvas.toDataURL("image/jpeg", 0.82);
  swatchCache.set(timberId, swatch);
  return swatch;
}

export function warmWoodTextures() {
  const idle =
    window.requestIdleCallback ?? ((cb: IdleRequestCallback) => window.setTimeout(cb, 200));
  idle(() => {
    (Object.keys(TIMBER_PRESETS) as TimberId[]).forEach((id) => getWoodTexture(id));
  });
}

export function disposeWoodTextures() {
  cache.forEach((set) => {
    set.color.dispose();
    set.bump.dispose();
  });
  cache.clear();
  swatchCache.clear();
}
