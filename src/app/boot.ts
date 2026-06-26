// Boot sequence: load the wasm module, populate the task dropdown from its
// exports, and render the preset image list. Run on page load from `main.ts`.

import { PRESET_IMAGES } from "../catalog";
import { t, tf } from "../i18n";
import { availableTasks, loadWasm } from "../loader";
import { state } from "../state";
import {
  imageSelect, imageUrl, log, setStatus, taskSelect,
} from "../ui";
import { loadImageFromUrl } from "./image-loader";
import { populateTaskSelect } from "./task-select";
import { refreshRunEnabled } from "./run-controller";

type LocalizedName = (task: string) => string;

function setTaskSelectPlaceholder(key: string): void {
  taskSelect.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.disabled = true;
  opt.selected = true;
  opt.dataset.i18n = key;
  opt.textContent = t(key);
  taskSelect.appendChild(opt);
}

/** Loads wasm, fills the task dropdown, and reports readiness/failure. */
export async function bootWasm(localizedName: LocalizedName): Promise<void> {
  setStatus("busy", t("status.loading"));
  setTaskSelectPlaceholder("task.loadingWasm");
  log(t("log.loading_wasm"));
  try {
    const mod = await loadWasm();
    state.mod = mod;
    const tasks = availableTasks(mod);
    populateTaskSelect(tasks, log);
    setStatus("ok", t("status.ready"));
    log(tf("log.wasm_loaded", { n: tasks.length }));
    log(tf("log.tasks", { tasks: tasks.map(localizedName).join(", ") }));
  } catch (err) {
    setStatus("err", t("status.err"));
    setTaskSelectPlaceholder("task.wasmLoadFailed");
    log(tf("log.error", { err: String(err) }));
  }
  refreshRunEnabled();
}

/** Fills the preset image dropdown and loads the first one. */
export function renderImagePresets(): void {
  imageSelect.innerHTML = "";
  for (const p of PRESET_IMAGES) {
    const opt = document.createElement("option");
    opt.value = p.url;
    opt.textContent = p.label;
    imageSelect.appendChild(opt);
  }
  if (PRESET_IMAGES.length === 0) return;
  imageSelect.value = PRESET_IMAGES[0].url;
  imageUrl.value = PRESET_IMAGES[0].upstreamUrl;
  void loadImageFromUrl(PRESET_IMAGES[0].url, PRESET_IMAGES[0].url, log);
}
