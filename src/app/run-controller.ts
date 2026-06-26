// Run-button gating + the inference click handler. `refreshRunEnabled` is the
// single source of truth for "can the user run right now?" — every loader and
// prompt mutation calls it after touching state.
//
// Inference runs in a Web Worker (`worker/inference.ts` via `worker-client`);
// this handler builds a plain run request, awaits the worker's serialized
// `Result`, then dispatches the matching renderer onto the main-thread canvas.
// Drawing stays on the main thread (it touches the DOM canvas); only the heavy
// wasm predict_* calls are off-thread, so the UI stays responsive.

import { currentLang, t, tf } from "../i18n";
import { state } from "../state";
import {
  canvasCtx, classifyOverlay, log, promptCrossImage, runBtn, setStatus,
} from "../ui";
import { postRun } from "./worker-client";
import { clearResultDisplay, showResultClearButton } from "./result-display";
import {
  classList, drawDetections, drawObbs, drawPoses, drawSegments, drawSemantic,
  renderClassifyOverlay, renderSemanticOverlay,
} from "../renderer";
import type { Canvas, SemanticClassStat } from "../renderer";
import type { Result } from "../worker/result";

/** Recomputes whether the Run button is enabled and updates its title/status. */
export function refreshRunEnabled(): void {
  const reasons: string[] = [];
  if (!state.mod) reasons.push(t("reason.wasm"));
  if (!state.task) reasons.push(t("reason.task"));
  if (!state.weightsBytes) reasons.push(t("reason.model"));
  if (!state.pixels) reasons.push(t("reason.image"));
  // YOLOE-visual needs at least one prompt (box/mask on the image, or a prompt
  // on a reference image in cross-image mode).
  if (state.task === "yoloe-visual") {
    const overlay = promptCrossImage.checked ? state.refOverlay : state.promptOverlay;
    if (!overlay || overlay.promptCount() === 0) reasons.push(t("reason.prompt"));
  }

  const wasBlocked = runBtn.disabled;
  const blocked = reasons.length > 0;
  runBtn.disabled = blocked;
  if (blocked) {
    const why = reasons.join(t("reason.join"));
    runBtn.title = why;
    setStatus("idle", why);
    return;
  }
  runBtn.title = "";
  // Just became runnable: the only thing the status could have shown was a
  // block reason, so clear it. A real result line is set by the run handler
  // *after* this returns, so it is never clobbered.
  if (wasBlocked) setStatus("idle", "");
}

/** The active overlay for visual prompts (reference in cross-image mode). */
function activeVisualOverlay() {
  return promptCrossImage.checked ? state.refOverlay : state.promptOverlay;
}

/** Wires the Run button click → build run request → worker → render result. */
export function bindRunButton(): void {
  runBtn.addEventListener("click", async () => {
    const task = state.task;
    if (!task || !state.mod || !state.weightsBytes || !state.pixels) return;

    clearResultDisplay({ resetStatus: false });
    setStatus("busy", t("status.busy"));
    runBtn.disabled = true;
    // The run disables the button, so refreshRunEnabled() in `finally` sees a
    // transient "wasBlocked→now runnable" transition and would clear the status.
    // Defer setting the result line until after refreshRunEnabled() so the real
    // result survives; capture success so we don't clobber an error.
    let ok = false;
    let resultLine = "";
    try {
      const t0 = performance.now();
      const resp = await postRun(buildRunRequest(task));
      const ms = (performance.now() - t0).toFixed(1);
      if (!resp.ok || !resp.result) {
        log(tf("log.error", { err: resp.error ?? "unknown" }));
        return;
      }
      // Emit any worker log lines, then render the result onto the canvas.
      for (const line of resp.logLines ?? []) log(line);
      const canvas = canvasCtx();
      renderResult(canvas, resp.result);
      showResultClearButton();
      resultLine = `${resp.summary} · ${ms} ms`;
      ok = true;
      log(`${localizedTaskName(task)}: ${resp.summary} (${ms} ms)`);
    } catch (err) {
      log(tf("log.error", { err: String(err) }));
      return;
    } finally {
      refreshRunEnabled();
      // Re-apply the outcome *after* refreshRunEnabled so its idle-clear doesn't
      // wipe it. Errors show a generic "failed" status.
      if (ok) setStatus("ok", resultLine);
      else setStatus("err", t("status.err"));
    }
  });
}

/** Assembles the plain run request from current state + the active prompt overlay. */
function buildRunRequest(task: string) {
  const isVisual = task === "yoloe-visual";
  const overlay = isVisual ? activeVisualOverlay() : null;
  const ref = isVisual ? state.refOverlay : null;
  // classify hides any leftover result overlay from a previous task.
  if (task !== "classify") classifyOverlay.hidden = true;
  const pixels = state.pixels!;
  const refPixels = isVisual && promptCrossImage.checked ? state.refPixels : null;
  return {
    task,
    lang: currentLang(),
    weightsBytes: state.weightsBytes!,
    pixels: pixels.data,
    width: pixels.width,
    height: pixels.height,
    options: { ...state.options },
    classNames: state.classNames,
    promptBoxes: overlay?.boxFlat() ?? new Float32Array(),
    promptMask: overlay?.rasterize() ?? null,
    promptCount: overlay?.promptCount() ?? 0,
    refPixels: refPixels ? refPixels.data : null,
    refWidth: refPixels ? refPixels.width : 0,
    refHeight: refPixels ? refPixels.height : 0,
    refPromptBoxes: ref?.boxFlat() ?? new Float32Array(),
    refPromptMask: ref?.rasterize() ?? null,
    refPromptCount: ref?.promptCount() ?? 0,
  };
}

/** Dispatches a task's plain result to its main-thread renderer. */
function renderResult(canvas: Canvas, result: Result): void {
  switch (result.kind) {
    case "detect":
      drawDetections(canvas, result.flat, state.classNames);
      break;
    case "obb":
      drawObbs(canvas, result.flat, state.classNames);
      break;
    case "segment":
      drawSegments(canvas, result.items, state.classNames);
      break;
    case "pose":
      drawPoses(canvas, result.items, state.classNames);
      break;
    case "classify": {
      const threshold = Number(state.options.confidence ?? 0.01);
      const text = classList(result.flat, state.classNames, threshold);
      if (text) log(text);
      renderClassifyOverlay(classifyOverlay, result.flat, state.classNames, 5, threshold);
      break;
    }
    case "semantic": {
      const stats: SemanticClassStat[] = drawSemantic(canvas, result);
      renderSemanticOverlay(
        classifyOverlay, stats, state.classNames, 19,
        t("semantic.title"),
      );
      break;
    }
  }
}

/** Localized task name for log lines (`Detection`, `目标检测`, …). */
function localizedTaskName(task: string): string {
  return t(`task.name.${task}`);
}
