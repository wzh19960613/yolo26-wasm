// Model (weights) loading. All three sources — preset, URL, file — funnel
// through `loadModel`, so error handling, class-name resolution, logging and
// the run-button recheck live in exactly one place.

import { fetchWithProgress, hideProgress } from "../fetch-progress";
import { tf, t } from "../i18n";
import { state } from "../state";
import { modelFile, modelProgress, modelProgressLabel } from "../ui";
import { refreshRunEnabled } from "./run-controller";

type Logger = (line: string) => void;

/** Resolves display class names for the current weights + task (best effort). */
function resolveClassNames(log: Logger): void {
  state.classNames = null;
  if (!state.mod?.classNames || !state.weightsBytes || !state.task) return;
  try {
    state.classNames = state.mod.classNames(state.weightsBytes, state.task);
    log(tf("log.class_names", { n: state.classNames.length }));
  } catch (err) {
    log(tf("log.class_names_unavailable", { err: String(err) }));
  }
}

/** Stores weights bytes, resolves class names, logs, and re-checks run state. */
export function loadModel(bytes: Uint8Array, source: string, log: Logger): void {
  state.weightsBytes = bytes;
  resolveClassNames(log);
  log(tf("log.model_loaded", { source, mb: (bytes.byteLength / 1048576).toFixed(1) }));
  refreshRunEnabled();
}

function failLoad(err: unknown, log: Logger): void {
  state.weightsBytes = null;
  hideProgress(modelProgress, modelProgressLabel);
  log(tf("log.model_load_failed", { err: String(err) }));
  refreshRunEnabled();
}

/** Loads weights from a URL with a streaming progress bar. */
export async function loadModelFromUrl(
  url: string,
  source: string,
  log: Logger,
): Promise<void> {
  try {
    log(tf("log.loading_model", { source }));
    const buf = await fetchWithProgress(url, modelProgress, modelProgressLabel);
    loadModel(buf, source, log);
  } catch (err) {
    failLoad(err, log);
  }
}

/** Loads weights from a user-selected file. */
export async function loadModelFromFile(log: Logger): Promise<void> {
  const file = modelFile.files?.[0];
  if (!file) return;
  try {
    log(tf("log.loading_model", { source: file.name }));
    const buf = new Uint8Array(await file.arrayBuffer());
    loadModel(buf, t("log.model_source_file"), log);
  } catch (err) {
    failLoad(err, log);
  }
}
