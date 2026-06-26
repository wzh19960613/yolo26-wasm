// Task dropdown: populating it from the wasm exports, switching tasks (which
// resets weights/options, auto-swaps the preset image for OBB, and toggles the
// prompt panel), and re-rendering localized option labels on language change.

import { PRESET_IMAGES, presetForTask } from "../catalog";
import { currentLang, t } from "../i18n";
import type { TaskKind } from "../../wasm-types";
import { state } from "../state";
import {
  classifyOverlay, imageSelect, imageSource, imageUrl, modelProgress,
  modelProgressLabel, modelUrl, renderOptions, resetOptions, setStatus,
  taskDesc, taskSelect,
} from "../ui";
import { hideProgress } from "../fetch-progress";
import { loadImageFromUrl } from "./image-loader";
import { loadModelFromUrl } from "./model-loader";
import { setPromptVisibility } from "./prompt-panel";
import { refreshRunEnabled } from "./run-controller";

type Logger = (line: string) => void;

/** Display name for a task in the dropdown (zh appends the raw id for clarity). */
function taskSelectName(task: string): string {
  const name = t(`task.name.${task}`);
  return currentLang() === "zh" && !task.startsWith("yoloe-") ? `${name} · ${task}` : name;
}

/** Fills the dropdown and applies the first task's full side effects. */
export function populateTaskSelect(tasks: TaskKind[], log: Logger): void {
  taskSelect.innerHTML = "";
  for (const task of tasks) {
    const opt = document.createElement("option");
    opt.value = task;
    opt.textContent = taskSelectName(task);
    taskSelect.appendChild(opt);
  }
  if (tasks.length > 0) {
    taskSelect.value = tasks[0];
    applyTask(tasks[0], log);
  }
}

/** Re-labels option text after a language switch. */
export function relabelTaskOptions(): void {
  for (const opt of taskSelect.options) {
    opt.textContent = opt.dataset.i18n ? t(opt.dataset.i18n) : taskSelectName(opt.value);
  }
}

/** Wires the task dropdown to switch tasks and reset downstream state. */
export function bindTaskSelect(log: Logger): void {
  taskSelect.addEventListener("change", () => {
    const task = taskSelect.value as TaskKind;
    state.task = task;
    state.weightsBytes = null;
    state.classNames = null;
    classifyOverlay.hidden = true;
    setStatus("idle", "");
    autoSwapPresetImage(task, log);
    hideProgress(modelProgress, modelProgressLabel);
    applyTask(task, log);
  });
}

/** Applies one task's full side effects (options, desc, weights, prompt panel). */
function applyTask(task: TaskKind, log: Logger): void {
  state.task = task;
  resetOptions(task);
  taskDesc.textContent = t(`task.desc.${task}`);
  renderOptions();
  const preset = presetForTask(task);
  // The model "from URL" default points at the bundled N-scale weights; the
  // image "from URL" default is the active image preset's CORS-friendly URL.
  modelUrl.value = preset.upstreamUrl;
  const img = PRESET_IMAGES.find((p) => p.url === imageSelect.value);
  imageUrl.value = img?.upstreamUrl ?? "";
  void loadModelFromUrl(preset.url, preset.label, log);
  setPromptVisibility(task);
  refreshRunEnabled();
}

/**
 * OBB works best on `boats.jpg`; every other task defaults to `bus.jpg`. Only
 * auto-swap when the image source is "preset" — never override a user-loaded
 * URL/file.
 */
function autoSwapPresetImage(task: TaskKind, log: Logger): void {
  if (imageSource.value !== "preset") return;
  const bus = PRESET_IMAGES.find((p) => p.id === "bus");
  const boats = PRESET_IMAGES.find((p) => p.id === "boats");
  if (!bus || !boats) return;
  if (task === "obb" && imageSelect.value === bus.url) {
    imageSelect.value = boats.url;
    imageUrl.value = boats.upstreamUrl;
    void loadImageFromUrl(boats.url, boats.url, log);
  } else if (task !== "obb" && imageSelect.value === boats.url) {
    imageSelect.value = bus.url;
    imageUrl.value = bus.upstreamUrl;
    void loadImageFromUrl(bus.url, bus.url, log);
  }
}
