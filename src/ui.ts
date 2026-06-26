// DOM element references + shared UI helpers (logging, status, canvas repaint,
// option-panel rendering) used across the app modules.

import type { Canvas } from "./renderer";
import { t } from "./i18n";
import { el, state } from "./state";
import { TASK_OPTIONS } from "./tasks-shared";

// Sidebar elements
export const taskSelect = el<HTMLSelectElement>("task-select");
export const taskDesc = el<HTMLParagraphElement>("task-desc");
export const modelSource = el<HTMLSelectElement>("model-source");
export const modelUrl = el<HTMLInputElement>("model-url");
export const modelLoadBtn = el<HTMLButtonElement>("model-load-btn");
export const modelFile = el<HTMLInputElement>("model-file");
export const modelUrlRow = el<HTMLDivElement>("model-url-row");
export const modelFileRow = el<HTMLDivElement>("model-file-row");
export const modelCorsHint = el<HTMLParagraphElement>("model-cors-hint");
export const modelProgress = el<HTMLProgressElement>("model-progress");
export const modelProgressLabel = el<HTMLSpanElement>("model-progress-label");
export const imageSource = el<HTMLSelectElement>("image-source");
export const imageSelect = el<HTMLSelectElement>("image-select");
export const imageUrl = el<HTMLInputElement>("image-url");
export const imageLoadBtn = el<HTMLButtonElement>("image-load-btn");
export const imageFile = el<HTMLInputElement>("image-file");
export const imagePresetRow = el<HTMLDivElement>("image-preset-row");
export const imageUrlRow = el<HTMLDivElement>("image-url-row");
export const imageFileRow = el<HTMLDivElement>("image-file-row");
export const imageCorsHint = el<HTMLParagraphElement>("image-cors-hint");
export const imageProgress = el<HTMLProgressElement>("image-progress");
export const imageProgressLabel = el<HTMLSpanElement>("image-progress-label");
export const optionsPanel = el<HTMLDivElement>("options-panel");
export const promptPanel = el<HTMLDivElement>("prompt-panel");
export const promptModeSelect = el<HTMLSelectElement>("prompt-mode");
export const promptCrossImage = el<HTMLInputElement>("prompt-cross-image");
export const refImageBtn = el<HTMLButtonElement>("ref-image-btn");
export const refImageInfo = el<HTMLParagraphElement>("ref-image-info");
export const promptCloseBtn = el<HTMLButtonElement>("prompt-close");
export const promptUndoBtn = el<HTMLButtonElement>("prompt-undo");
export const promptClearBtn = el<HTMLButtonElement>("prompt-clear");
export const langSelect = el<HTMLSelectElement>("lang-select");
export const runBtn = el<HTMLButtonElement>("run-btn");
export const runInfo = el<HTMLParagraphElement>("run-info");
export const canvas = el<HTMLCanvasElement>("canvas");
export const canvasStack = el<HTMLDivElement>("canvas-stack");
export const refPane = el<HTMLDivElement>("ref-pane");
export const refCanvas = el<HTMLCanvasElement>("ref-canvas");
export const refCanvasStack = el<HTMLDivElement>("ref-canvas-stack");
export const logPre = el<HTMLPreElement>("log");
export const classifyOverlay = el<HTMLDivElement>("classify-overlay");
export const resultClearBtn = el<HTMLButtonElement>("result-clear-btn");

/** Appends a line to the log panel. */
export function log(line: string): void {
  logPre.textContent += line + "\n";
  logPre.scrollTop = logPre.scrollHeight;
}

/** Renders a status line into the run bar (above the Run button). */
export function setStatus(kind: "idle" | "ok" | "err" | "busy", text: string): void {
  runInfo.className = `hint run-bar__status status status--${kind}`;
  runInfo.textContent = text;
  runInfo.hidden = text.length === 0;
}

/** Paints the source image onto the canvas and returns the 2D context. */
export function canvasCtx(): Canvas {
  const pixels = state.pixels;
  if (!pixels) throw new Error("no image loaded");
  canvas.width = pixels.width;
  canvas.height = pixels.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");
  ctx.putImageData(
    new ImageData(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height),
    0, 0,
  );
  return { ctx, width: pixels.width, height: pixels.height };
}

/** Renders the option panel for the current task. */
export function renderOptions(): void {
  optionsPanel.innerHTML = "";
  const task = state.task;
  if (!task) { optionsPanel.hidden = true; return; }
  const allFields = TASK_OPTIONS[task] ?? [];
  const visibleFields = allFields.filter((f) => !f.showIf || f.showIf(state.options));
  optionsPanel.hidden = visibleFields.length === 0;
  for (const field of allFields) {
    if (field.showIf && !field.showIf(state.options)) continue;
    const wrap = document.createElement("div");
    wrap.className = "field";
    const label = document.createElement("label");
    label.textContent = t(field.label);
    label.htmlFor = `opt-${field.key}`;
    wrap.appendChild(label);
    if (field.kind === "checkbox") {
      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = `opt-${field.key}`;
      input.checked = state.options[field.key] as boolean;
      input.addEventListener("change", () => {
        state.options[field.key] = input.checked;
        renderOptions();
      });
      wrap.appendChild(input);
    } else {
      const input = document.createElement("input");
      input.type = field.kind === "number" ? "number" : "text";
      input.id = `opt-${field.key}`;
      input.value = String(state.options[field.key]);
      if (field.kind === "number") input.step = "any";
      input.addEventListener("change", () => {
        state.options[field.key] = field.kind === "number" ? Number(input.value) : input.value;
      });
      wrap.appendChild(input);
    }
    optionsPanel.appendChild(wrap);
  }
}

/** Resets option defaults for a task. */
export function resetOptions(task: string): void {
  state.options = {};
  for (const f of TASK_OPTIONS[task] ?? []) state.options[f.key] = f.default;
}
