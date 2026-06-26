// Polygon rasterization (even-odd ray casting) + box flattening, producing the
// flat arrays the wasm visual-prompt entry points expect.

import type { Box, Polygon } from "./prompt-canvas";

/**
 * Rasterizes polygons into `[n * imgH * imgW]` bytes (255 inside, 0 outside).
 * Returns null when no polygons or zero canvas size. Even-odd ray casting.
 */
export function rasterizePolygons(
  polygons: Polygon[],
  imgW: number,
  imgH: number,
): Uint8Array | null {
  if (polygons.length === 0 || imgW === 0 || imgH === 0) return null;
  const n = polygons.length;
  const out = new Uint8Array(n * imgW * imgH);
  for (let p = 0; p < n; p++) {
    const pts = polygons[p].points;
    if (pts.length < 3) continue;
    const base = p * imgW * imgH;
    for (let y = 0; y < imgH; y++) {
      const xs: number[] = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i].y;
        const yj = pts[j].y;
        if (yi === yj) continue;
        if ((y >= yi) !== (y >= yj)) {
          const tt = (y - yi) / (yj - yi);
          xs.push(pts[i].x + tt * (pts[j].x - pts[i].x));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(0, Math.ceil(xs[k]));
        const x1 = Math.min(imgW, Math.floor(xs[k + 1]));
        for (let x = x0; x < x1; x++) out[base + y * imgW + x] = 255;
      }
    }
  }
  return out;
}

/** Flat `[x1,y1,x2,y2, ...]` Float32Array of all committed boxes. */
export function boxesToFlat(boxes: Box[]): Float32Array {
  const out: number[] = [];
  for (const b of boxes) out.push(b.x1, b.y1, b.x2, b.y2);
  return Float32Array.from(out);
}
