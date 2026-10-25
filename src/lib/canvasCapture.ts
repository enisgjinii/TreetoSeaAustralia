let canvasElement: HTMLCanvasElement | null = null;
let hiResFrame: ((scale: number) => HTMLCanvasElement | null) | null = null;

export function registerCanvas(element: HTMLCanvasElement | null) {
  canvasElement = element;
}

/** Lets the canvas hand over a frame rendered at a higher pixel ratio. */
export function registerHiResFrame(provider: ((scale: number) => HTMLCanvasElement | null) | null) {
  hiResFrame = provider;
}

export function hasCanvas() {
  return Boolean(canvasElement);
}

/** The live WebGL canvas, for anything that needs to read or record it. */
export function getCanvasElement() {
  return canvasElement;
}

/**
 * The shape name, set large behind the board exactly as the studio shows it.
 * Uses the page's own typeface so exports match the interface.
 */
export function drawBackdropWord(
  ctx: CanvasRenderingContext2D,
  word: string,
  width: number,
  height: number,
) {
  const text = word.toUpperCase();
  const family = getComputedStyle(document.body).fontFamily || "Helvetica, Arial, sans-serif";
  const fontAt = (size: number) => `700 ${Math.round(size)}px ${family}`;

  let size = height * 0.34;
  ctx.font = fontAt(size);
  const measured = ctx.measureText(text).width;
  if (measured > width * 0.84) size *= (width * 0.84) / measured;

  ctx.save();
  ctx.font = fontAt(size);
  ctx.fillStyle = "rgba(22,24,26,0.1)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const spacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ("letterSpacing" in spacing) spacing.letterSpacing = `${-Math.round(size * 0.045)}px`;
  ctx.fillText(text, width / 2, height / 2);
  ctx.restore();
}

/** A frame of the stage, preferring the sharper render when it is available. */
function stageFrame(): HTMLCanvasElement | null {
  if (hiResFrame) {
    try {
      const sharp = hiResFrame(2.5);
      if (sharp) return sharp;
    } catch {
      // Fall through to the live canvas.
    }
  }
  return canvasElement;
}

/**
 * A clean plate of the live view: white paper, the name set into the backdrop,
 * and the board composited over it. Exported at the renderer's own resolution.
 */
export function composeSnapshot(word: string): string | null {
  const source = stageFrame();
  if (!source) return null;
  if (!source.width || !source.height) return null;

  const width = Math.min(3200, Math.max(1600, source.width));
  const height = Math.round((source.height / source.width) * width);
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  drawBackdropWord(ctx, word, width, height);
  ctx.drawImage(source, 0, 0, width, height);

  return out.toDataURL("image/png");
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
