/** Longest side a stamped logo is kept at; a fin mark never needs more. */
const LOGO_SIDE = 256;

/**
 * Reads an uploaded image into a square PNG data URL, fitted with transparent
 * margins so the mark keeps its proportions on the fin.
 */
export async function readLogo(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(LOGO_SIDE / bitmap.width, LOGO_SIDE / bitmap.height, 1);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = LOGO_SIDE;
  canvas.height = LOGO_SIDE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");
  ctx.drawImage(bitmap, (LOGO_SIDE - width) / 2, (LOGO_SIDE - height) / 2, width, height);
  bitmap.close();
  return canvas.toDataURL("image/png");
}
