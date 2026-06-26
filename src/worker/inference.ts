// Inference worker entry. Loads the wasm module once (its own instance,
// independent of the main-thread one used for classNames/task discovery), then
// serves `run` messages by dispatching to the per-task compute functions and
// posting back a serialized plain `Result`.
//
// The wasm glue (src/wasm/yolo26.js) is worker-safe: it only uses fetch/URL/
// WebAssembly, and resolves its sibling `_bg.wasm` via import.meta.url, which a
// Vite module worker supports. Vite bundles this worker + the dynamic import.

import { setLang } from "../i18n";
import { loadWasm } from "../loader";
import type { WasmModule } from "../../wasm-types";
import { runTask, type WorkerCtx } from "./task-runners";
import type { RunRequest, RunResponse } from "./result";

// `self` is the DedicatedWorkerGlobalScope here, but the DOM lib types it as
// Window. Declare it explicitly so postMessage(message, transfer[]) type-checks
// (the Window overloads disagree with the worker signature).
const wself = self as unknown as {
  onmessage: ((e: MessageEvent<RunRequest>) => void) | null;
  postMessage(message: unknown, transfer: Transferable[]): void;
  postMessage(message: unknown): void;
};

let mod: WasmModule | null = null;
let loading: Promise<WasmModule> | null = null;

async function ensureModule(): Promise<WasmModule> {
  if (mod) return mod;
  if (!loading) loading = loadWasm();
  mod = await loading;
  return mod;
}

// Kick off the load immediately so the first run is fast.
void ensureModule();

wself.onmessage = async (e: MessageEvent<RunRequest>) => {
  const req = e.data;
  if (!req || req.type !== "run") return;
  // Keep the worker's locale in sync with the main thread so log lines /
  // summaries come back localized.
  setLang(req.lang);
  try {
    const m = await ensureModule();
    const ctx: WorkerCtx = {
      mod: m,
      weightsBytes: req.weightsBytes,
      pixels: req.pixels,
      width: req.width,
      height: req.height,
      options: req.options,
      logLines: [],
    };
    const y = {
      ctx,
      promptBoxes: req.promptBoxes,
      promptMask: req.promptMask,
      refPixels: req.refPixels,
      refWidth: req.refWidth,
      refHeight: req.refHeight,
      refPromptBoxes: req.refPromptBoxes,
      refPromptMask: req.refPromptMask,
      refPromptCount: req.refPromptCount,
      promptCount: req.promptCount,
    };
    const { summary, result } = runTask(req.task, ctx, y);
    const resp: RunResponse = {
      id: req.id, type: "run", ok: true,
      summary, logLines: ctx.logLines, result,
    };
    // Transfer the heavy typed-array buffers back (no copy).
    wself.postMessage(resp, transferList(resp));
  } catch (err) {
    const resp: RunResponse = {
      id: req.id, type: "run", ok: false,
      error: String(err),
    };
    wself.postMessage(resp);
  }
};

/** Collects transferable buffers from a response (result + its masks). */
function transferList(resp: RunResponse): Transferable[] {
  const list: Transferable[] = [];
  const r = resp.result;
  if (!r) return list;
  if (r.kind === "detect" || r.kind === "obb" || r.kind === "classify") {
    list.push(r.flat.buffer as ArrayBuffer);
  } else if (r.kind === "semantic") {
    list.push(r.classes.buffer as ArrayBuffer);
  } else if (r.kind === "segment" || r.kind === "pose") {
    for (const it of r.items) {
      if (r.kind === "segment") list.push((it as { mask: Uint8Array }).mask.buffer as ArrayBuffer);
      else list.push((it as { keypoints: Float32Array }).keypoints.buffer as ArrayBuffer);
    }
  }
  return list;
}
