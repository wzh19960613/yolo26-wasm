// Main-thread task façade. Inference compute lives in the worker
// (`worker/task-runners.ts`); this module only re-exports the option-field
// schema + types shared by the UI (options panel, run-button gating). The
// render dispatch (task → draw function) lives in `app/run-controller.ts`.

export type { OptionField } from "./tasks-shared";
export { TASK_OPTIONS, COMMON } from "./tasks-shared";
