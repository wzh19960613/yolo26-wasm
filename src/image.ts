// Loads an image (URL or File) into an RGBA pixel buffer plus dimensions, the
// shape the wasm entry points expect.

export interface Pixels {
  /** RGBA pixel data, row-major `[h * w * 4]`. */
  data: Uint8Array;
  width: number;
  height: number;
}

/** Decodes a decoded `ImageBitmap` into RGBA pixels + dimensions. */
export async function pixelsFromBitmap(bitmap: ImageBitmap): Promise<Pixels> {
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");
  ctx.drawImage(bitmap, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return {
    data: new Uint8Array(imageData.data.buffer.slice(0)),
    width: canvas.width,
    height: canvas.height,
  };
}

export async function loadPixelsFromUrl(url: string): Promise<Pixels> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch ${url} failed: ${res.status}`);
  const blob = await res.blob();
  const bitmap = await createImageBitmap(blob);
  try {
    return await pixelsFromBitmap(bitmap);
  } finally {
    bitmap.close();
  }
}

export async function loadPixelsFromFile(file: File): Promise<Pixels> {
  const bitmap = await createImageBitmap(file);
  try {
    return await pixelsFromBitmap(bitmap);
  } finally {
    bitmap.close();
  }
}
