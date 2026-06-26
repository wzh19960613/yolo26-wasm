// Image loading. Preset, URL (with progress) and file sources all funnel
// through `setImage`, which owns state, the canvas repaint, logging and the
// run-button recheck. Pixel decoding reuses `image.ts` for bitmap → RGBA.

import { fetchWithProgress, hideProgress } from "../fetch-progress";
import { type Pixels, loadPixelsFromFile, loadPixelsFromUrl, pixelsFromBitmap } from "../image";
import { tf } from "../i18n";
import { state } from "../state";
import { canvasCtx, imageProgress, imageProgressLabel } from "../ui";
import { clearResultDisplay } from "./result-display";
import { refreshRunEnabled } from "./run-controller";

type Logger = (line: string) => void;

/** Decodes already-fetched bytes into RGBA pixels (URL-with-progress path). */
async function pixelsFromBytes(buf: Uint8Array): Promise<Pixels> {
  const bitmap = await createImageBitmap(new Blob([buf.buffer as ArrayBuffer]));
  try {
    return await pixelsFromBitmap(bitmap);
  } finally {
    bitmap.close();
  }
}

/** Stores pixels, repaints the canvas, logs, and re-checks run state. */
function setImage(pixels: Pixels, logLine: string, log: Logger): void {
  state.pixels = pixels;
  canvasCtx();
  clearResultDisplay({ redraw: false });
  state.promptOverlay?.clear();
  state.promptOverlay?.syncSize();
  requestAnimationFrame(() => state.promptOverlay?.alignToCanvas());
  log(logLine);
  refreshRunEnabled();
}

function failLoad(err: unknown, log: Logger): void {
  state.pixels = null;
  clearResultDisplay({ redraw: false });
  state.promptOverlay?.clear();
  hideProgress(imageProgress, imageProgressLabel);
  log(tf("log.image_load_failed", { err: String(err) }));
  refreshRunEnabled();
}

/** Loads a preset/local image path (no progress bar — same-origin fetch). */
export async function loadImageFromUrl(
  url: string, label: string, log: Logger,
): Promise<void> {
  try {
    log(tf("log.loading_image", { source: label }));
    const pixels = await loadPixelsFromUrl(url);
    setImage(pixels, tf("log.image_loaded", { url: label, w: pixels.width, h: pixels.height }), log);
  } catch (err) {
    failLoad(err, log);
  }
}

/** Loads a remote image URL with a streaming progress bar. */
export async function loadImageFromUrlWithProgress(
  url: string, log: Logger,
): Promise<void> {
  // Local paths skip the progress bar (small, same-origin).
  if (url.startsWith("/")) return loadImageFromUrl(url, url, log);
  try {
    log(tf("log.loading_image", { source: url }));
    const buf = await fetchWithProgress(url, imageProgress, imageProgressLabel);
    const pixels = await pixelsFromBytes(buf);
    setImage(pixels, tf("log.image_loaded", { url, w: pixels.width, h: pixels.height }), log);
  } catch (err) {
    failLoad(err, log);
  }
}

/** Loads an image from a user-selected file. */
export async function loadImageFromFile(file: File, log: Logger): Promise<void> {
  try {
    log(tf("log.loading_image", { source: file.name }));
    const pixels = await loadPixelsFromFile(file);
    setImage(
      pixels,
      tf("log.image_loaded_file", { name: file.name, w: pixels.width, h: pixels.height }),
      log,
    );
  } catch (err) {
    failLoad(err, log);
  }
}
