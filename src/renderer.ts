// Canvas overlay rendering for every task family. Each renderer takes a plain
// `Result` (produced off-main-thread by the inference worker) and draws onto
// the 2D context already sized to the source image. No wasm types here — the
// worker owns those and ships plain data across the thread boundary.

import { t } from "./i18n";
import type { PoseItem, SegmentItem } from "./worker/result";

const COLORS = [
  "#ff6b6b",
  "#4ecdc4",
  "#ffe66d",
  "#a8e6cf",
  "#c7a8ff",
  "#ffa726",
  "#26c6da",
  "#ef5bbf",
];

const SEMANTIC_COLORS = [
  "#804080", // road
  "#f423e8", // sidewalk
  "#464646", // building
  "#66669c", // wall
  "#be9999", // fence
  "#999999", // pole
  "#faaa1e", // traffic light
  "#dcdc00", // traffic sign
  "#6b8e23", // vegetation
  "#98fb98", // terrain
  "#4682b4", // sky
  "#dc143c", // person
  "#ff0000", // rider
  "#00008e", // car
  "#000046", // truck
  "#003c64", // bus
  "#005064", // train
  "#0000e6", // motorcycle
  "#770b20", // bicycle
];

function color(i: number): string {
  return COLORS[i % COLORS.length];
}

function semanticColor(i: number): string {
  return SEMANTIC_COLORS[i % SEMANTIC_COLORS.length];
}

export interface Canvas {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
}

export interface SemanticClassStat {
  classId: number;
  pixels: number;
  ratio: number;
  color: string;
}

/** Formats a class label, preferring a name over the raw id. */
export function classLabel(classNames: string[] | null, classId: number): string {
  if (classNames && classNames[classId]) return classNames[classId];
  return `cls ${classId}`;
}

/** Draws a detect result's flat `[x,y,w,h,conf,classId, ...]` vector. */
export function drawDetections(
  canvas: Canvas,
  flat: Float32Array,
  classNames: string[] | null = null,
): number {
  const { ctx } = canvas;
  const stride = 6;
  const n = flat.length / stride;
  ctx.lineWidth = 3;
  ctx.font = "bold 14px sans-serif";
  ctx.textBaseline = "top";
  for (let i = 0; i < n; i++) {
    const o = i * stride;
    const x = flat[o], y = flat[o + 1], w = flat[o + 2], h = flat[o + 3];
    const conf = flat[o + 4], classId = flat[o + 5] | 0;
    const c = color(classId);
    ctx.strokeStyle = c;
    ctx.strokeRect(x, y, w, h);
    const label = `${classLabel(classNames, classId)} ${(conf * 100).toFixed(0)}%`;
    const lw = ctx.measureText(label).width + 8;
    ctx.fillStyle = c;
    ctx.fillRect(x, y, lw, 18);
    ctx.fillStyle = "#000";
    ctx.fillText(label, x + 4, y + 2);
  }
  return n;
}

/** Draws an obb result's flat `[cx,cy,w,h,angle,conf,classId, ...]` vector. */
export function drawObbs(
  canvas: Canvas,
  flat: Float32Array,
  classNames: string[] | null = null,
): number {
  const { ctx } = canvas;
  const stride = 7;
  const n = flat.length / stride;
  ctx.lineWidth = 3;
  ctx.font = "bold 14px sans-serif";
  ctx.textBaseline = "top";
  for (let i = 0; i < n; i++) {
    const o = i * stride;
    const cx = flat[o], cy = flat[o + 1], w = flat[o + 2], h = flat[o + 3];
    const angle = flat[o + 4], conf = flat[o + 5], classId = flat[o + 6] | 0;
    const c = color(classId);
    ctx.strokeStyle = c;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    const label = `${classLabel(classNames, classId)} ${(conf * 100).toFixed(0)}%`;
    const lw = ctx.measureText(label).width + 8;
    ctx.fillStyle = c;
    ctx.fillRect(cx - w / 2, cy - h / 2, lw, 18);
    ctx.fillStyle = "#000";
    ctx.fillText(label, cx - w / 2 + 4, cy - h / 2 + 2);
  }
  return n;
}

/**
 * Rasterizes a binary mask (`Uint8Array` of `maskW * maskH`, nonzero = inside)
 * into a same-size ImageData with the given RGBA color, then draws it scaled to
 * the canvas via a temporary offscreen canvas + drawImage (smooth upscaling).
 */
function drawMaskScaled(
  ctx: CanvasRenderingContext2D,
  arr: Uint8Array,
  maskW: number,
  maskH: number,
  rgb: { r: number; g: number; b: number },
  canvasW: number,
  canvasH: number,
  alpha: number,
): void {
  const tmp = document.createElement("canvas");
  tmp.width = maskW;
  tmp.height = maskH;
  const tctx = tmp.getContext("2d");
  if (!tctx) return;
  const img = tctx.createImageData(maskW, maskH);
  for (let i = 0; i < arr.length; i++) {
    if (arr[i]) {
      img.data[i * 4] = rgb.r;
      img.data[i * 4 + 1] = rgb.g;
      img.data[i * 4 + 2] = rgb.b;
      img.data[i * 4 + 3] = Math.round(alpha * 255);
    }
  }
  tctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, canvasW, canvasH);
  ctx.restore();
}

export function drawSegments(
  canvas: Canvas,
  items: SegmentItem[],
  classNames: string[] | null = null,
): number {
  const { ctx, width, height } = canvas;
  ctx.lineWidth = 3;
  ctx.font = "bold 14px sans-serif";
  ctx.textBaseline = "top";
  for (const s of items) {
    const c = color(s.classId);
    // Masks come at the model's native resolution (often much smaller than the
    // source image unless high_resolution is set); scale them up to the canvas.
    if (s.mask.length === s.maskWidth * s.maskHeight) {
      drawMaskScaled(ctx, s.mask, s.maskWidth, s.maskHeight, hexToRgb(c), width, height, 0.45);
    }
    ctx.strokeStyle = c;
    ctx.strokeRect(s.x, s.y, s.width, s.height);
    const label = `${classLabel(classNames, s.classId)} ${(s.confidence * 100).toFixed(0)}%`;
    const w = ctx.measureText(label).width + 8;
    ctx.fillStyle = c;
    ctx.fillRect(s.x, s.y, w, 18);
    ctx.fillStyle = "#000";
    ctx.fillText(label, s.x + 4, s.y + 2);
  }
  return items.length;
}

// COCO skeleton connections (17-keypoint model). Skipped when the model has a
// different keypoint count.
const COCO_SKELETON: [number, number][] = [
  [0, 1], [0, 2], [1, 3], [2, 4],
  [5, 6], [5, 7], [7, 9], [6, 8], [8, 10],
  [5, 11], [6, 12], [11, 12],
  [11, 13], [13, 15], [12, 14], [14, 16],
];

export function drawPoses(
  canvas: Canvas,
  items: PoseItem[],
  classNames: string[] | null = null,
): number {
  const { ctx } = canvas;
  ctx.lineWidth = 3;
  ctx.font = "bold 14px sans-serif";
  ctx.textBaseline = "top";
  for (const p of items) {
    ctx.strokeStyle = "#4ecdc4";
    ctx.strokeRect(p.x, p.y, p.width, p.height);
    const label = `${classLabel(classNames, p.classId)} ${(p.confidence * 100).toFixed(0)}%`;
    const lw = ctx.measureText(label).width + 8;
    ctx.fillStyle = "#4ecdc4";
    ctx.fillRect(p.x, p.y, lw, 18);
    ctx.fillStyle = "#000";
    ctx.fillText(label, p.x + 4, p.y + 2);
    const stride = p.keypoints.length / p.keypointsCount;
    const pts: { x: number; y: number; v: number }[] = [];
    for (let k = 0; k < p.keypointsCount; k++) {
      const x = p.keypoints[k * stride];
      const y = p.keypoints[k * stride + 1];
      const v = stride >= 3 ? p.keypoints[k * stride + 2] : 1;
      pts.push({ x, y, v });
    }
    // Skeleton
    if (p.keypointsCount === 17) {
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 2;
      for (const [a, b] of COCO_SKELETON) {
        if (pts[a]?.v > 0 && pts[b]?.v > 0) {
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        }
      }
    }
    // Joints
    ctx.fillStyle = "#ffe66d";
    for (const pt of pts) {
      if (pt.v > 0) ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
    }
  }
  return items.length;
}

/** Draws a semantic result's class map + returns per-class coverage stats. */
export function drawSemantic(
  canvas: Canvas,
  map: { width: number; height: number; classes: Uint32Array },
): SemanticClassStat[] {
  const { ctx, width, height } = canvas;
  // Scale the argmax map up to the canvas with nearest-neighbor coloring.
  // Semantic models (e.g. Cityscapes) typically have NO background class —
  // every id 0..N-1 is a real class, so render them all.
  const classes = map.classes;
  if (classes.length !== map.width * map.height) return [];
  const tmp = document.createElement("canvas");
  tmp.width = map.width;
  tmp.height = map.height;
  const tctx = tmp.getContext("2d");
  if (!tctx) return [];
  const img = tctx.createImageData(map.width, map.height);
  const counts = new Map<number, number>();
  for (let i = 0; i < classes.length; i++) {
    const c = classes[i];
    counts.set(c, (counts.get(c) ?? 0) + 1);
    const rgb = hexToRgb(semanticColor(c));
    img.data[i * 4] = rgb.r;
    img.data[i * 4 + 1] = rgb.g;
    img.data[i * 4 + 2] = rgb.b;
    img.data[i * 4 + 3] = 160;
  }
  tctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, 0, 0, width, height);
  ctx.restore();
  return [...counts.entries()]
    .map(([classId, pixels]) => ({
      classId,
      pixels,
      ratio: pixels / classes.length,
      color: semanticColor(classId),
    }))
    .sort((a, b) => b.pixels - a.pixels || a.classId - b.classId);
}

/** Formats up to 5 confident class labels from a flat `[classId, conf, ...]`. */
export function classList(
  flat: Float32Array,
  classNames: string[] | null = null,
  minConfidence = 0,
): string {
  const lines: string[] = [];
  const n = flat.length / 2;
  for (let i = 0; i < n && lines.length < 5; i++) {
    const classId = flat[i * 2] | 0;
    const conf = flat[i * 2 + 1];
    if (conf < minConfidence) continue;
    lines.push(`${classLabel(classNames, classId)}: ${(conf * 100).toFixed(2)}%`);
  }
  return lines.join("\n");
}

/** Counts scores at/above a confidence threshold in a flat `[classId, conf, ...]`. */
export function classificationCount(flat: Float32Array, minConfidence = 0): number {
  let n = 0;
  const count = flat.length / 2;
  for (let i = 0; i < count; i++) {
    if (flat[i * 2 + 1] >= minConfidence) n++;
  }
  return n;
}

/**
 * Renders the top-N classification labels into the `#classify-overlay` element
 * as labeled progress bars. Clears/hides the overlay when `scores` is null.
 * `scores` is the flat `[classId, confidence, ...]` vector (descending conf).
 * The overlay has a draggable, collapsible header (shared with semantic).
 */
export function renderClassifyOverlay(
  overlay: HTMLElement,
  scores: Float32Array | null,
  classNames: string[] | null,
  topN = 5,
  minConfidence = 0,
  titleText = t("classify.title"),
): void {
  overlay.innerHTML = "";
  if (!scores || scores.length === 0) {
    overlay.hidden = true;
    return;
  }
  const shown: { classId: number; confidence: number }[] = [];
  const n = scores.length / 2;
  for (let i = 0; i < n && shown.length < topN; i++) {
    const classId = scores[i * 2] | 0;
    const confidence = scores[i * 2 + 1];
    if (confidence >= minConfidence) shown.push({ classId, confidence });
  }
  if (shown.length === 0) {
    overlay.hidden = true;
    return;
  }
  overlay.hidden = false;
  attachOverlayHeader(overlay, titleText, "classify");
  // Bar widths are relative to the top score so the leader fills the bar.
  const top = shown[0].confidence || 1;
  for (const s of shown) {
    const row = document.createElement("div");
    row.className = "classify-overlay__row";

    const bar = document.createElement("div");
    bar.className = "classify-overlay__bar";
    const fill = document.createElement("div");
    fill.className = "classify-overlay__fill";
    fill.style.width = `${Math.max(2, (s.confidence / top) * 100)}%`;
    const name = document.createElement("span");
    name.className = "classify-overlay__name";
    name.textContent = classLabel(classNames, s.classId);
    fill.appendChild(name);
    bar.appendChild(fill);
    row.appendChild(bar);

    const pct = document.createElement("span");
    pct.className = "classify-overlay__pct";
    pct.textContent = `${(s.confidence * 100).toFixed(1)}%`;
    row.appendChild(pct);

    overlay.appendChild(row);
  }
}

/**
 * Renders semantic-segmentation class coverage using the same colors as the
 * mask overlay, so the legend and canvas are directly comparable.
 */
export function renderSemanticOverlay(
  overlay: HTMLElement,
  stats: SemanticClassStat[],
  classNames: string[] | null,
  topN = 19,
  titleText = t("semantic.title"),
): void {
  overlay.innerHTML = "";
  if (stats.length === 0) {
    overlay.hidden = true;
    return;
  }
  overlay.hidden = false;
  attachOverlayHeader(overlay, titleText, "semantic");

  const top = stats[0]?.pixels || 1;
  for (const stat of stats.slice(0, topN)) {
    const row = document.createElement("div");
    row.className = "classify-overlay__row";

    const bar = document.createElement("div");
    bar.className = "classify-overlay__bar";
    const fill = document.createElement("div");
    fill.className = "classify-overlay__fill";
    fill.style.backgroundColor = stat.color;
    fill.style.width = `${Math.max(2, (stat.pixels / top) * 100)}%`;

    const name = document.createElement("span");
    name.className = "classify-overlay__name";
    name.style.color = readableTextColor(stat.color);
    name.textContent = classLabel(classNames, stat.classId);
    fill.appendChild(name);
    bar.appendChild(fill);
    row.appendChild(bar);

    const pct = document.createElement("span");
    pct.className = "classify-overlay__pct";
    pct.textContent = formatRatio(stat.ratio);
    row.appendChild(pct);

    overlay.appendChild(row);
  }
}

// Per-kind collapse memory so re-rendering (e.g. after re-run or language
// switch) keeps the user's collapsed/expanded choice.
const overlayCollapsed: Record<string, boolean> = {};

/**
 * Prepends a draggable header to the result overlay: a title plus a collapse
 * toggle. The header is the drag handle (pointer capture); the toggle folds all
 * `.classify-overlay__row` rows via a `--collapsed` class. Header + toggle get
 * `pointer-events:auto` so they work despite the overlay being otherwise
 * click-through (`pointer-events:none`).
 */
function attachOverlayHeader(overlay: HTMLElement, titleText: string, kind: string): void {
  const head = document.createElement("div");
  head.className = "classify-overlay__head";

  const title = document.createElement("span");
  title.className = "classify-overlay__title";
  title.textContent = titleText;
  head.appendChild(title);

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "classify-overlay__toggle";
  toggle.textContent = overlayCollapsed[kind] ? "▾" : "▴";
  toggle.title = t("classify.toggle");
  toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    overlayCollapsed[kind] = !overlayCollapsed[kind];
    overlay.classList.toggle("classify-overlay--collapsed", overlayCollapsed[kind]);
    toggle.textContent = overlayCollapsed[kind] ? "▾" : "▴";
  });
  head.appendChild(toggle);

  makeOverlayDraggable(head, overlay);

  if (overlayCollapsed[kind]) overlay.classList.add("classify-overlay--collapsed");
  overlay.appendChild(head);
}

/**
 * Wires pointer-based dragging of the whole overlay by its header handle. The
 * overlay is `position:absolute`; dragging overrides its top/left. Confined to
 * the parent canvas-stack via getBoundingClientRect clamping.
 */
function makeOverlayDraggable(handle: HTMLElement, overlay: HTMLElement): void {
  handle.addEventListener("pointerdown", (e) => {
    if ((e.target as HTMLElement).closest(".classify-overlay__toggle")) return;
    const parent = overlay.parentElement;
    if (!parent) return;
    e.preventDefault();
    const overlayRect = overlay.getBoundingClientRect();
    const parentRect = parent.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    // Current pinned position relative to the parent.
    const baseLeft = overlayRect.left - parentRect.left;
    const baseTop = overlayRect.top - parentRect.top;
    handle.setPointerCapture(e.pointerId);

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      overlay.style.left = `${baseLeft + dx}px`;
      overlay.style.top = `${baseTop + dy}px`;
    };
    const onUp = (ev: PointerEvent) => {
      handle.releasePointerCapture(ev.pointerId);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      handle.removeEventListener("pointercancel", onUp);
    };
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onUp);
  });
}

function formatRatio(ratio: number): string {
  const pct = ratio * 100;
  return `${pct < 1 ? pct.toFixed(2) : pct.toFixed(1)}%`;
}

function readableTextColor(hex: string): string {
  const rgb = hexToRgb(hex);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.58 ? "#111318" : "#fff";
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return { r: 255, g: 255, b: 255 };
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
