// Global mutable UI state shared across the app modules, plus a typed
// `getElementById` helper.

import type { Pixels } from "./image";
import type { PromptOverlay } from "./prompt-canvas";
import type { TaskKind, WasmModule } from "../wasm-types";

/** Global mutable UI state. */
export interface State {
  mod: WasmModule | null;
  task: TaskKind | null;
  weightsBytes: Uint8Array | null;
  pixels: Pixels | null;
  classNames: string[] | null;
  options: Record<string, number | string | boolean>;
  /** Lazily created overlay for YOLOE-visual target-image prompts. */
  promptOverlay: PromptOverlay | null;
  /** Cross-image: reference image pixels. */
  refPixels: Pixels | null;
  /** Cross-image: reference image overlay. */
  refOverlay: PromptOverlay | null;
}

export const state: State = {
  mod: null,
  task: null,
  weightsBytes: null,
  pixels: null,
  classNames: null,
  options: {},
  promptOverlay: null,
  refPixels: null,
  refOverlay: null,
};

/** Typed `getElementById` shortcut. */
export function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing #${id}`);
  return node as T;
}
