// Lazily imports the wasm-pack web module and reports which task classes it
// exports. The wasm glue and binary are committed at
// `src/wasm/yolo26.{js,_bg.wasm}` so Vite treats them as source assets (it
// refuses to import files under `/public` from source). The glue's default
// `new URL('yolo26_bg.wasm', import.meta.url)` resolution finds the sibling
// `.wasm` automatically — no extra Vite config is needed.

import type { TaskKind, WasmModule } from "../wasm-types";

const TASK_EXPORTS: { task: TaskKind; className: keyof WasmModule }[] = [
  { task: "detect", className: "DetectModel" },
  { task: "segment", className: "SegmentModel" },
  { task: "semantic", className: "SemanticModel" },
  { task: "classify", className: "ClassifyModel" },
  { task: "pose", className: "PoseModel" },
  { task: "obb", className: "ObbModel" },
  { task: "yoloe-visual", className: "YoloeVisualModel" },
  { task: "yoloe-pf", className: "YoloePromptFreeModel" },
];

let cached: WasmModule | null = null;

/** Dynamically imports and initializes the wasm module. */
export async function loadWasm(): Promise<WasmModule> {
  if (cached) return cached;
  // Dynamic import of a specifier Vite can statically resolve. The glue
  // resolves its sibling `_bg.wasm` via `new URL(..., import.meta.url)`.
  const mod = (await import("./wasm/yolo26.js")) as unknown as WasmModule;
  // `mod.default` IS the `init` function (wasm-pack web target); awaiting it
  // instantiates the wasm and populates the module-level `wasm` exports
  // referenced by every exported class.
  if (typeof mod.default === "function") {
    await mod.default();
  }
  cached = mod;
  return mod;
}

/** Returns the task kinds actually present on the loaded module. */
export function availableTasks(mod: WasmModule): TaskKind[] {
  return TASK_EXPORTS.filter((e) => typeof mod[e.className] === "function").map(
    (e) => e.task,
  );
}
