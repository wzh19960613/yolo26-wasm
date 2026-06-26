// Drawing primitives for the prompt overlay canvas (boxes, polygons, draft
// strokes). Used by `prompt-canvas.ts`, which owns interaction state.

import type { Box } from "./prompt-canvas";

const PROMPT_COLORS = [
  "#ff6b6b", "#4ecdc4", "#ffe66d", "#a8e6cf", "#c7a8ff", "#ffa726",
];

export function lineWidthFor(canvasW: number): number {
  return Math.max(2, canvasW / 400);
}

export function drawBox(
  ctx: CanvasRenderingContext2D,
  b: Box, color: string, label: number, lw: number,
  fill: boolean, dashed: boolean,
): void {
  ctx.strokeStyle = color;
  ctx.fillStyle = color + "22";
  ctx.lineWidth = lw;
  if (dashed) ctx.setLineDash([6, 4]);
  ctx.strokeRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
  if (fill) ctx.fillRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
  ctx.setLineDash([]);
  if (label > 0) {
    ctx.font = "bold 16px sans-serif";
    ctx.textBaseline = "top";
    ctx.fillStyle = color;
    ctx.fillText(String(label), b.x1 + 4, b.y1 + 4);
  }
}

export function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: { x: number; y: number }[],
  color: string, label: number, lw: number, closed: boolean,
): void {
  if (pts.length === 0) return;
  ctx.strokeStyle = color;
  ctx.fillStyle = color + "33";
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  if (closed) {
    ctx.closePath();
    ctx.fill();
  }
  ctx.stroke();
  ctx.fillStyle = color;
  for (const p of pts) ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  if (closed && label > 0) {
    ctx.font = "bold 16px sans-serif";
    ctx.textBaseline = "top";
    ctx.fillText(String(label), pts[0].x + 6, pts[0].y + 6);
  }
}

export function drawDraft(
  ctx: CanvasRenderingContext2D,
  pts: { x: number; y: number }[],
  cursor: { x: number; y: number } | null,
  lw: number, imgScale: number,
): void {
  ctx.strokeStyle = "#4f8cff";
  ctx.lineWidth = lw;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  if (cursor) ctx.lineTo(cursor.x, cursor.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#4f8cff";
  for (const p of pts) ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  if (pts.length >= 3 && cursor) {
    const near = Math.hypot(cursor.x - pts[0].x, cursor.y - pts[0].y) <
      15 * imgScale;
    if (near) {
      ctx.fillStyle = "#ffe66d";
      ctx.fillRect(pts[0].x - 5, pts[0].y - 5, 10, 10);
    }
  }
}

export { PROMPT_COLORS };
