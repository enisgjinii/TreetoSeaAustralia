let canvasElement: HTMLCanvasElement | null = null;

export function registerCanvas(element: HTMLCanvasElement | null) {
  canvasElement = element;
}

export function hasCanvas() {
  return Boolean(canvasElement);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  width: number,
  height: number,
  sourceWidth: number,
  sourceHeight: number,
) {
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const w = sourceWidth * scale;
  const h = sourceHeight * scale;
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
}

export interface SnapshotMeta {
  board: string;
  dimensions: string;
  timber: string;
  fins: string;
  surface: string;
  compare?: string | null;
}

export function composeSnapshot(meta: SnapshotMeta): string | null {
  if (!canvasElement) return null;
  const source = canvasElement;
  if (!source.width || !source.height) return null;

  const width = 1600;
  const stageHeight = Math.round((source.height / source.width) * width);
  const footerHeight = 230;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = stageHeight + footerHeight;
  const ctx = out.getContext("2d");
  if (!ctx) return null;

  const stageGradient = ctx.createLinearGradient(0, 0, width * 0.7, stageHeight);
  stageGradient.addColorStop(0, "#f5f3ed");
  stageGradient.addColorStop(0.55, "#edeae2");
  stageGradient.addColorStop(1, "#ddd8cc");
  ctx.fillStyle = stageGradient;
  ctx.fillRect(0, 0, width, stageHeight);

  const glow = ctx.createRadialGradient(width * 0.5, stageHeight * 0.4, 20, width * 0.5, stageHeight * 0.4, width * 0.6);
  glow.addColorStop(0, "rgba(255,255,255,0.55)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, stageHeight);

  ctx.save();
  drawCover(ctx, source, width, stageHeight, source.width, source.height);
  ctx.restore();

  const footerTop = stageHeight;
  ctx.fillStyle = "#f8f7f4";
  ctx.fillRect(0, footerTop, width, footerHeight);

  ctx.fillStyle = "#17191b";
  ctx.fillRect(0, footerTop, width, 2);

  const pad = 64;
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#8c9193";
  ctx.font = "500 15px Arial, Helvetica, sans-serif";
  ctx.fillText("TREE TO SEA  /  THE STUDIO", pad, footerTop + 54);

  ctx.fillStyle = "#17191b";
  ctx.font = "400 50px Georgia, 'Times New Roman', serif";
  ctx.fillText(meta.board, pad, footerTop + 112);

  ctx.fillStyle = "#5c6366";
  ctx.font = "400 18px Arial, Helvetica, sans-serif";
  ctx.fillText(meta.dimensions, pad, footerTop + 146);

  const detailX = width * 0.52;
  ctx.fillStyle = "#17191b";
  ctx.font = "500 15px Arial, Helvetica, sans-serif";
  ctx.fillText("TIMBER", detailX, footerTop + 54);
  ctx.fillStyle = "#5c6366";
  ctx.font = "400 17px Arial, Helvetica, sans-serif";
  ctx.fillText(meta.timber, detailX, footerTop + 80);

  ctx.fillStyle = "#17191b";
  ctx.font = "500 15px Arial, Helvetica, sans-serif";
  ctx.fillText("FINS", detailX + 210, footerTop + 54);
  ctx.fillStyle = "#5c6366";
  ctx.font = "400 17px Arial, Helvetica, sans-serif";
  ctx.fillText(meta.fins, detailX + 210, footerTop + 80);

  ctx.fillStyle = "#17191b";
  ctx.font = "500 15px Arial, Helvetica, sans-serif";
  ctx.fillText("FINISH", detailX + 390, footerTop + 54);
  ctx.fillStyle = "#5c6366";
  ctx.font = "400 17px Arial, Helvetica, sans-serif";
  ctx.fillText(meta.surface, detailX + 390, footerTop + 80);

  if (meta.compare) {
    ctx.fillStyle = "#5c6366";
    ctx.font = "400 17px Arial, Helvetica, sans-serif";
    ctx.fillText(`Compared with ${meta.compare}`, detailX, footerTop + 124);
  }

  ctx.fillStyle = "#8c9193";
  ctx.font = "400 14px Arial, Helvetica, sans-serif";
  ctx.fillText(
    "Independent concept by ANEN Builds. Illustrative shape, material and configuration only.",
    pad,
    footerTop + 192,
  );
  ctx.fillText(
    "Not an official Tree to Sea product. No pricing or availability is represented.",
    pad,
    footerTop + 214,
  );

  ctx.fillStyle = "#b98b5d";
  ctx.fillRect(width - pad - 180, footerTop + 188, 180, 2);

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
