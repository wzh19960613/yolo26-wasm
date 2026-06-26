// Result-display state shared by inference runs and image changes. Canvas-drawn
// results are cleared by repainting the source image; DOM result overlays and
// the floating clear button are hidden here as one operation.

import { state } from "../state";
import { canvasCtx, classifyOverlay, resultClearBtn, setStatus } from "../ui";

interface ClearResultOptions {
  /** Repaint the source image, wiping canvas-drawn boxes/masks/poses. */
  redraw?: boolean;
  /** Clear the run-bar status text as well as the visual result. */
  resetStatus?: boolean;
}

/** Shows the floating clear-result button after a successful render. */
export function showResultClearButton(): void {
  resultClearBtn.hidden = false;
}

/** Clears the visible result while keeping the loaded image and prompts. */
export function clearResultDisplay(options: ClearResultOptions = {}): void {
  const { redraw = true, resetStatus = true } = options;
  if (redraw && state.pixels) canvasCtx();

  classifyOverlay.hidden = true;
  classifyOverlay.innerHTML = "";
  classifyOverlay.classList.remove("classify-overlay--collapsed");
  classifyOverlay.style.left = "";
  classifyOverlay.style.top = "";

  resultClearBtn.hidden = true;
  if (resetStatus) setStatus("idle", "");
}

/** Wires the floating clear-result button. */
export function bindResultClearButton(): void {
  resultClearBtn.addEventListener("click", () => {
    clearResultDisplay();
  });
}
