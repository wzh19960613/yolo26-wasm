// Shared task metadata imported by BOTH threads. The main thread needs the
// option-field schemas to render the options panel; the worker needs nothing
// from here but imports it for the type. Inference compute (wasm-object
// construction) lives in `worker/task-runners.ts`, not here.

/** Option-field schema rendered into the options panel for a task. */
export interface OptionField {
  key: string;
  label: string;
  kind: "number" | "text" | "checkbox";
  default: number | string | boolean;
  showIf?: (opts: Record<string, number | string | boolean>) => boolean;
}

/** Shared confidence-threshold field used by most tasks. */
export const COMMON: OptionField[] = [
  { key: "confidence", label: "opt.confidence", kind: "number", default: 0.25 },
];

/**
 * Per-task option schemas (declarations only — no wasm refs). `ui.ts` renders
 * these into the options panel; `task-select.ts` resets defaults from them.
 * Kept in sync with the worker's compute expectations in `task-runners.ts`.
 */
export const TASK_OPTIONS: Record<string, OptionField[]> = {
  detect: [
    ...COMMON,
    { key: "sahi", label: "opt.sahi", kind: "checkbox", default: false },
    // SAHI sub-options are only visible when the `sahi` checkbox is on.
    { key: "sliceW", label: "opt.sliceW", kind: "number", default: 320, showIf: (o) => o.sahi === true },
    { key: "sliceH", label: "opt.sliceH", kind: "number", default: 320, showIf: (o) => o.sahi === true },
    { key: "overlapW", label: "opt.overlapW", kind: "number", default: 0.2, showIf: (o) => o.sahi === true },
    { key: "overlapH", label: "opt.overlapH", kind: "number", default: 0.2, showIf: (o) => o.sahi === true },
    { key: "fullImg", label: "opt.fullImg", kind: "checkbox", default: true, showIf: (o) => o.sahi === true },
    { key: "matchThr", label: "opt.matchThr", kind: "number", default: 0.45, showIf: (o) => o.sahi === true },
    { key: "classAgnostic", label: "opt.classAgnostic", kind: "checkbox", default: false, showIf: (o) => o.sahi === true },
  ],
  obb: [...COMMON],
  segment: [
    ...COMMON,
    // Default to source-image-resolution masks so the overlay isn't blocky.
    { key: "highRes", label: "opt.highResMask", kind: "checkbox", default: true },
  ],
  semantic: [
    // Semantic maps are tiny at native resolution (e.g. 60×80); default to
    // source-image resolution so the overlay isn't blocky when scaled up.
    { key: "highRes", label: "opt.highResMask", kind: "checkbox", default: true },
  ],
  classify: [
    { key: "confidence", label: "opt.confidence", kind: "number", default: 0.01 },
  ],
  pose: [...COMMON],
  "yoloe-visual": [
    ...COMMON,
    { key: "highRes", label: "opt.highResMask", kind: "checkbox", default: true },
  ],
  "yoloe-pf": [
    ...COMMON,
    { key: "highRes", label: "opt.highResMask", kind: "checkbox", default: true },
    { key: "maxShow", label: "opt.maxShow", kind: "number", default: 10 },
  ],
};
