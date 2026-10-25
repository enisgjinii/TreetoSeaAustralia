"use client";

import { drawBackdropWord, getCanvasElement } from "./canvasCapture";

/**
 * Records the live stage into a video file, entirely in the browser.
 *
 * The WebGL canvas is transparent, so every frame is composited onto white
 * paper with the shape name set into the backdrop, matching the studio and the
 * still export. MP4 (H.264) is preferred; browsers that cannot encode it fall
 * back to WebM and the caller is told which one it got.
 */

export interface RecordedClip {
  blob: Blob;
  extension: "mp4" | "webm";
  mimeType: string;
}

const MP4_TYPES = [
  'video/mp4;codecs="avc1.42E01E"',
  'video/mp4;codecs="avc1.4D401E"',
  'video/mp4;codecs="avc1"',
  "video/mp4",
];

const WEBM_TYPES = ['video/webm;codecs="vp9"', 'video/webm;codecs="vp8"', "video/webm"];

function pickEncoder(): { mimeType: string; extension: "mp4" | "webm" } | null {
  if (typeof MediaRecorder === "undefined") return null;
  if (typeof HTMLCanvasElement.prototype.captureStream !== "function") return null;
  for (const mimeType of MP4_TYPES) {
    if (MediaRecorder.isTypeSupported(mimeType)) return { mimeType, extension: "mp4" };
  }
  for (const mimeType of WEBM_TYPES) {
    if (MediaRecorder.isTypeSupported(mimeType)) return { mimeType, extension: "webm" };
  }
  return null;
}

export function canRecordClip() {
  return pickEncoder() !== null;
}

export function supportsMp4() {
  return pickEncoder()?.extension === "mp4";
}

export async function recordStageClip({
  word,
  durationMs = 6000,
  onProgress,
  audio = null,
}: {
  word: string;
  durationMs?: number;
  onProgress?: (progress: number) => void;
  /** Sound to record alongside the picture; it stays owned by its source. */
  audio?: MediaStream | null;
}): Promise<RecordedClip> {
  const source = getCanvasElement();
  const encoder = pickEncoder();
  if (!source || !encoder || !source.width || !source.height) {
    throw new Error("This browser cannot record the stage.");
  }

  const width = 1920;
  const height = Math.round((source.height / source.width) * width);
  const frame = document.createElement("canvas");
  frame.width = width;
  frame.height = height;
  const ctx = frame.getContext("2d");
  if (!ctx) throw new Error("This browser cannot record the stage.");

  const paint = () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    drawBackdropWord(ctx, word, width, height);
    ctx.drawImage(source, 0, 0, width, height);
  };

  paint();

  const picture = frame.captureStream(30);
  const stream = new MediaStream([...picture.getVideoTracks(), ...(audio?.getAudioTracks() ?? [])]);
  const recorder = new MediaRecorder(stream, {
    mimeType: encoder.mimeType,
    videoBitsPerSecond: 14_000_000,
  });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };
  const finished = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: encoder.mimeType.split(";")[0] }));
  });

  const startedAt = performance.now();
  recorder.start(200);

  await new Promise<void>((resolve) => {
    const tick = () => {
      const elapsed = performance.now() - startedAt;
      paint();
      onProgress?.(Math.min(1, elapsed / durationMs));
      if (elapsed >= durationMs) {
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  recorder.stop();
  const blob = await finished;
  picture.getTracks().forEach((track) => track.stop());

  return { blob, extension: encoder.extension, mimeType: encoder.mimeType };
}
