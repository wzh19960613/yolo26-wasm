// YOLOE-visual prompt UI: the target-image overlay lifecycle, the cross-image
// reference-image modal, mode switching, and keyboard shortcuts. The overlay
// itself (drawing + rasterization) lives in `prompt-canvas.ts`.

import type { Pixels } from "../image";
import { loadPixelsFromFile } from "../image";
import { t, tf } from "../i18n";
import { PromptOverlay } from "../prompt-canvas";
import { state } from "../state";
import {
  canvas, canvasCtx, canvasStack, promptClearBtn, promptCloseBtn,
  promptCrossImage, promptModeSelect, promptPanel, promptUndoBtn, refCanvas,
  refCanvasStack, refImageBtn, refImageInfo, refPane,
} from "../ui";
import { refreshRunEnabled } from "./run-controller";

type Logger = (line: string) => void;

// `#canvas` / `#ref-canvas` use `object-fit: contain`, so their rendered boxes
// change continuously as the viewport/sidebar/panels resize. The prompt
// overlays' CSS boxes must be re-aligned to those rendered rectangles on every
// change, otherwise the prompts drift off the image. ResizeObserver fires for
// box changes window resize alone would miss (e.g. scrollbar appearing).
let canvasObserver: ResizeObserver | null = null;

/** Shows the prompt panel only for the visual task, (re)creating its overlay. */
export function setPromptVisibility(task: string): void {
  const show = task === "yoloe-visual";
  promptPanel.hidden = !show;
  if (show) {
    ensurePromptOverlay();
  } else {
    // Leaving the visual task: tear down the target overlay AND any reference
    // image/overlay so no stale pane lingers in the viewport. Also reset the
    // cross-image toggle so re-entering the task starts in intra-image mode.
    detachPromptOverlay();
    resetReferenceImage();
    promptCrossImage.checked = false;
    refPane.hidden = true;
  }
}

function ensurePromptOverlay(): void {
  // Size the backing canvas before the overlay syncs, so box/mask coords match.
  if (state.pixels) canvasCtx();
  if (state.promptOverlay?.element().isConnected) {
    state.promptOverlay.syncSize();
    updatePromptModeUI();
    return;
  }
  const overlay = new PromptOverlay(canvas);
  overlay.element().classList.add("prompt-overlay");
  overlay.element().addEventListener("pointerup", () => refreshRunEnabled());
  canvasStack.appendChild(overlay.element());
  requestAnimationFrame(() => overlay.alignToCanvas());
  state.promptOverlay = overlay;
  startCanvasObserver();
  updatePromptModeUI();
}

/** Keeps both prompt overlays aligned to their (resizable) backing canvases. */
function startCanvasObserver(): void {
  stopCanvasObserver();
  canvasObserver = new ResizeObserver(onResizeAlign);
  canvasObserver.observe(canvas);
  if (refCanvas.isConnected) canvasObserver.observe(refCanvas);
  // Fallback: some object-fit layout changes settle outside ResizeObserver
  // (e.g. on some browsers a full-window resize with no box change).
  window.addEventListener("resize", onResizeAlign);
}

function stopCanvasObserver(): void {
  canvasObserver?.disconnect();
  canvasObserver = null;
  window.removeEventListener("resize", onResizeAlign);
}

/** Window-resize fallback alignment (both overlays). */
function onResizeAlign(): void {
  state.promptOverlay?.alignToCanvas();
  state.refOverlay?.alignToCanvas();
}

function detachPromptOverlay(): void {
  stopCanvasObserver();
  state.promptOverlay?.element().remove();
  state.promptOverlay = null;
}

/** Returns the overlay that should receive edits right now (ref or target). */
function editTarget(): PromptOverlay | null {
  return promptCrossImage.checked ? state.refOverlay : state.promptOverlay;
}

/** Updates hint text + close-button visibility for the active draw mode. */
export function updatePromptModeUI(): void {
  const isMask = promptModeSelect.value === "mask";
  const hint = document.getElementById("prompt-hint");
  if (hint) hint.textContent = t(isMask ? "prompt.hintMask" : "prompt.hintBox");
  promptCloseBtn.hidden = !isMask;
  state.promptOverlay?.setMode(promptModeSelect.value as "box" | "mask");
  state.refOverlay?.setMode(promptModeSelect.value as "box" | "mask");
}

/** Wires the mode select, cross-image checkbox, action buttons and keyboard. */
export function bindPromptControls(getLogger: () => Logger): void {
  promptModeSelect.addEventListener("change", updatePromptModeUI);

  promptCrossImage.addEventListener("change", () => {
    const cross = promptCrossImage.checked;
    // In cross-image mode, prompts only belong on the reference image — disable
    // drawing on the target overlay so it can't be annotated by mistake.
    state.promptOverlay?.setEnabled(!cross);
    state.refOverlay?.setEnabled(cross);
    if (cross) {
      // Entering cross-image mode: drop any prompts drawn on the target image
      // (they won't be used) and start the reference side from a clean slate,
      // so a stale ref image from an earlier cross-image session never lingers.
      state.promptOverlay?.clear();
      resetReferenceImage();
      refPane.hidden = false;
      startCanvasObserver(); // (re)observe refCanvas now that it's laid out
    } else {
      // Leaving cross-image mode: drop the reference image + its overlay.
      resetReferenceImage();
      refPane.hidden = true;
    }
    refreshRunEnabled();
  });

  promptCloseBtn.addEventListener("click", () => {
    editTarget()?.closeDrafting();
    refreshRunEnabled();
  });
  promptClearBtn.addEventListener("click", () => {
    editTarget()?.clear();
    refreshRunEnabled();
  });
  promptUndoBtn.addEventListener("click", () => {
    editTarget()?.undoLast();
    refreshRunEnabled();
  });

  // Hidden file input reused for each reference-image selection.
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.hidden = true;
  document.body.appendChild(fileInput);
  refImageBtn.addEventListener("click", () => { fileInput.value = ""; fileInput.click(); });
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const logger = getLogger();
    try {
      logger(tf("log.loading_image", { source: file.name }));
      const pixels = await loadPixelsFromFile(file);
      state.refPixels = pixels;
      renderRefImage(pixels);
      // Once a reference image is loaded, the button swaps to "re-select".
      refImageBtn.textContent = t("prompt.reloadRef");
      refImageInfo.textContent = tf("prompt.refLoaded", { w: pixels.width, h: pixels.height });
      logger(tf("log.image_loaded_file", { name: file.name, w: pixels.width, h: pixels.height }));
    } catch (err) {
      state.refPixels = null;
      logger(tf("log.image_load_failed", { err: String(err) }));
    }
    refreshRunEnabled();
  });

  window.addEventListener("keydown", (e) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
    if (state.task !== "yoloe-visual") return;
    if (editTarget()?.onKey(e)) { e.preventDefault(); refreshRunEnabled(); }
  });
}

/**
 * Renders the loaded reference image into the inline `#ref-pane` (right side of
 * the viewport split) and builds its prompt overlay on top. No modal — the
 * reference image lives next to the target image so both can be annotated at
 * once. Re-uses the single shared `#ref-canvas`.
 */
function renderRefImage(pixels: Pixels): void {
  // Drop any previous overlay (its backing-canvas reference is the same node,
  // but a fresh overlay is cleaner than re-syncing an old one).
  detachRefOverlay();

  refCanvas.width = pixels.width;
  refCanvas.height = pixels.height;
  const rctx = refCanvas.getContext("2d")!;
  const tmp = document.createElement("canvas");
  tmp.width = pixels.width;
  tmp.height = pixels.height;
  tmp.getContext("2d")!.putImageData(
    new ImageData(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height), 0, 0);
  rctx.clearRect(0, 0, refCanvas.width, refCanvas.height);
  rctx.drawImage(tmp, 0, 0);

  const overlay = new PromptOverlay(refCanvas);
  overlay.element().classList.add("prompt-overlay");
  // A reference overlay is only ever created in cross-image mode, but set its
  // enabled flag explicitly from the checkbox so the state is always correct.
  overlay.setEnabled(promptCrossImage.checked);
  refCanvasStack.appendChild(overlay.element());
  state.refOverlay = overlay;
  overlay.element().addEventListener("pointerup", () => refreshRunEnabled());
  // Defer CSS alignment one frame so the now-visible pane has been laid out.
  requestAnimationFrame(() => overlay.alignToCanvas());
  updatePromptModeUI();
}

/** Removes the reference overlay (keeps the ref canvas node for reuse). */
function detachRefOverlay(): void {
  state.refOverlay?.element().remove();
  state.refOverlay = null;
}

/**
 * Clears every trace of a loaded reference image: the overlay, the canvas
 * pixels (so a stale picture never shows after `false→true`), the stored
 * pixels, the info line and the button label. Used both when entering
 * cross-image mode (fresh slate) and when leaving it.
 */
function resetReferenceImage(): void {
  state.refPixels = null;
  detachRefOverlay();
  // Clearing the canvas backing store wipes any previously painted pixels.
  refCanvas.width = 0;
  refCanvas.height = 0;
  refImageInfo.textContent = t("prompt.refNone");
  refImageBtn.textContent = t("prompt.loadRef");
}
