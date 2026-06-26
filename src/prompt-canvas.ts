// Visual-prompt drawing overlay for YOLOE visual segmentation. Supports box
// (drag rectangle) and mask (polygon) annotation modes. Drawing/rasterization
// helpers are in `prompt-draw.ts` and `prompt-rasterize.ts`.

import { boxesToFlat, rasterizePolygons } from "./prompt-rasterize";
import { drawBox, drawDraft, drawPolygon, lineWidthFor, PROMPT_COLORS } from "./prompt-draw";

export interface Box { x1: number; y1: number; x2: number; y2: number; }
export interface Polygon { points: { x: number; y: number }[]; }
export type PromptMode = "box" | "mask";

const CLOSE_THRESHOLD_CSS_PX = 15;

export class PromptOverlay {
  private overlay: HTMLCanvasElement;
  private octx: CanvasRenderingContext2D;
  private backing: HTMLCanvasElement;
  mode: PromptMode = "box";
  /**
   * Whether this overlay accepts pointer edits. In cross-image mode the target
   * image's overlay is disabled (prompts only go on the reference image); when
   * disabled, pointer handlers no-op and the crosshair cursor is dropped.
   */
  enabled = true;
  private boxes: Box[] = [];
  private polygons: Polygon[] = [];
  private drafting: { x: number; y: number }[] = [];
  private cursor: { x: number; y: number } | null = null;
  private dragStart: { x: number; y: number } | null = null;
  private activePointerId: number | null = null;

  constructor(backing: HTMLCanvasElement) {
    this.backing = backing;
    this.overlay = document.createElement("canvas");
    this.overlay.className = "prompt-overlay";
    this.octx = this.overlay.getContext("2d")!;
    this.syncSize();
    this.attach();
  }

  element(): HTMLCanvasElement { return this.overlay; }

  syncSize(): void {
    // Internal resolution matches the backing canvas (image pixel dimensions).
    this.overlay.width = this.backing.width;
    this.overlay.height = this.backing.height;
    this.alignToCanvas();
    this.redraw();
  }

  /** Aligns the overlay's CSS position/size to the backing canvas's rendered
   *  rectangle. Safe to call when the overlay is in the DOM; no-op otherwise
   *  (e.g. during construction before appendChild, or when the canvas is
   *  momentarily zero-sized during layout). */
  alignToCanvas(): void {
    const parent = this.overlay.parentElement;
    if (!parent) return; // not yet in the DOM — skip CSS alignment.
    const rect = this.backing.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return; // canvas not laid out yet.
    const prect = parent.getBoundingClientRect();
    this.overlay.style.left = `${rect.left - prect.left}px`;
    this.overlay.style.top = `${rect.top - prect.top}px`;
    this.overlay.style.width = `${rect.width}px`;
    this.overlay.style.height = `${rect.height}px`;
  }

  setMode(mode: PromptMode): void {
    this.mode = mode;
    this.releaseActivePointer();
    this.drafting = []; this.dragStart = null; this.cursor = null;
    this.redraw();
  }

  /** Toggles interactivity. Disabling cancels any in-progress edit and drops
   *  the crosshair cursor so the overlay reads as non-interactive. */
  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    this.overlay.style.cursor = enabled ? "crosshair" : "default";
    this.overlay.style.pointerEvents = enabled ? "auto" : "none";
    if (!enabled) {
      this.releaseActivePointer();
      this.dragStart = null;
      this.cursor = null;
    }
    this.redraw();
  }

  clear(): void {
    this.releaseActivePointer();
    this.boxes = []; this.polygons = []; this.drafting = [];
    this.dragStart = null; this.cursor = null;
    this.redraw();
  }

  getBoxes(): Box[] { return this.boxes; }
  getPolygons(): Polygon[] { return this.polygons; }

  undoLast(): void {
    if (this.drafting.length > 0) this.drafting.pop();
    else if (this.polygons.length > 0) this.polygons.pop();
    else if (this.boxes.length > 0) this.boxes.pop();
    this.redraw();
  }

  promptCount(): number { return this.boxes.length + this.polygons.length; }

  boxFlat(): Float32Array { return boxesToFlat(this.boxes); }

  rasterize(): Uint8Array | null {
    return rasterizePolygons(this.polygons, this.backing.width, this.backing.height);
  }

  closeDrafting(): boolean {
    if (this.drafting.length < 3) return false;
    this.polygons.push({ points: this.drafting.slice() });
    this.drafting = []; this.cursor = null;
    this.redraw();
    return true;
  }

  cancelDrafting(): void {
    this.releaseActivePointer();
    this.drafting = []; this.dragStart = null; this.redraw();
  }

  onKey(e: KeyboardEvent): boolean {
    if (e.key === "Enter" && this.mode === "mask") return this.closeDrafting();
    if (e.key === "Escape") { this.cancelDrafting(); return true; }
    if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); this.undoLast(); return true; }
    return false;
  }

  private attach(): void {
    const on = (t: string, f: (e: Event) => void) => this.overlay.addEventListener(t, f);
    on("pointerdown", (e) => this.onPointerDown(e as PointerEvent));
    on("pointermove", (e) => this.onPointerMove(e as PointerEvent));
    on("pointerup", (e) => this.onPointerUp(e as PointerEvent));
    on("pointercancel", (e) => this.onPointerCancel(e as PointerEvent));
    on("pointerleave", (e) => this.onPointerLeave(e as PointerEvent));
    on("contextmenu", (e) => e.preventDefault());
  }

  private toImageCoords(e: { clientX: number; clientY: number }) {
    const r = this.overlay.getBoundingClientRect();
    const x = (e.clientX - r.left) * (this.overlay.width / r.width);
    const y = (e.clientY - r.top) * (this.overlay.height / r.height);
    // Clamp to image bounds so prompts can't extend outside the picture.
    return {
      x: Math.max(0, Math.min(this.overlay.width - 1, x)),
      y: Math.max(0, Math.min(this.overlay.height - 1, y)),
    };
  }

  private get imgScale(): number {
    const r = this.overlay.getBoundingClientRect();
    return r.width > 0 ? this.overlay.width / r.width : 1;
  }

  private onPointerDown(e: PointerEvent): void {
    if (!this.enabled || !e.isPrimary || e.button !== 0 || this.activePointerId !== null) return;
    e.preventDefault();
    this.activePointerId = e.pointerId;
    this.overlay.setPointerCapture(e.pointerId);
    const p = this.toImageCoords(e);
    this.cursor = p;
    if (this.mode === "box") { this.dragStart = p; }
    else {
      if (this.drafting.length >= 3 &&
        Math.hypot(p.x - this.drafting[0].x, p.y - this.drafting[0].y) < CLOSE_THRESHOLD_CSS_PX * this.imgScale) {
        this.closeDrafting(); return;
      }
      this.drafting.push(p);
    }
    this.redraw();
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.enabled || (this.activePointerId !== null && e.pointerId !== this.activePointerId)) return;
    if (this.activePointerId !== null) e.preventDefault();
    this.cursor = this.toImageCoords(e);
    if (this.drafting.length > 0 || this.dragStart) this.redraw();
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.enabled || e.pointerId !== this.activePointerId) return;
    e.preventDefault();
    if (this.mode === "box" && this.dragStart) {
      const p = this.toImageCoords(e);
      const b: Box = {
        x1: Math.min(this.dragStart.x, p.x), y1: Math.min(this.dragStart.y, p.y),
        x2: Math.max(this.dragStart.x, p.x), y2: Math.max(this.dragStart.y, p.y),
      };
      if (b.x2 - b.x1 > 3 && b.y2 - b.y1 > 3) this.boxes.push(b);
    }
    this.dragStart = null;
    this.releaseActivePointer();
    if (e.pointerType !== "mouse") this.cursor = null;
    this.redraw();
  }

  private onPointerCancel(e: PointerEvent): void {
    if (e.pointerId !== this.activePointerId) return;
    e.preventDefault();
    this.dragStart = null;
    this.releaseActivePointer();
    if (e.pointerType !== "mouse") this.cursor = null;
    this.redraw();
  }

  private onPointerLeave(e: PointerEvent): void {
    if (e.pointerId === this.activePointerId) return;
    this.cursor = null;
    this.redraw();
  }

  private releaseActivePointer(): void {
    if (this.activePointerId === null) return;
    if (this.overlay.hasPointerCapture(this.activePointerId)) {
      this.overlay.releasePointerCapture(this.activePointerId);
    }
    this.activePointerId = null;
  }

  private redraw(): void {
    const { width: w, height: h } = this.overlay;
    this.octx.clearRect(0, 0, w, h);
    const lw = lineWidthFor(w);
    let idx = 0;
    for (const b of this.boxes) {
      drawBox(this.octx, b, PROMPT_COLORS[idx % PROMPT_COLORS.length], idx + 1, lw, true, false);
      idx++;
    }
    for (const poly of this.polygons) {
      drawPolygon(this.octx, poly.points, PROMPT_COLORS[idx % PROMPT_COLORS.length], idx + 1, lw, true);
      idx++;
    }
    if (this.mode === "box" && this.dragStart && this.cursor) {
      drawBox(this.octx, {
        x1: Math.min(this.dragStart.x, this.cursor.x), y1: Math.min(this.dragStart.y, this.cursor.y),
        x2: Math.max(this.dragStart.x, this.cursor.x), y2: Math.max(this.dragStart.y, this.cursor.y),
      }, "#4f8cff", 0, lw, true, true);
    }
    if (this.mode === "mask" && this.drafting.length > 0) {
      drawDraft(this.octx, this.drafting, this.cursor, lw, this.imgScale);
    }
  }
}
