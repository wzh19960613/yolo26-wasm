// Entry point. Boots the app and binds the sidebar, task dropdown, prompt
// panel, run button and language switcher. Each subsystem lives in its own
// module under `./app`; this file only orchestrates them.

import { t, applyI18n } from "./i18n";
import { log, modelProgress, modelProgressLabel, imageProgress, imageProgressLabel, setStatus, taskDesc } from "./ui";
import { hideProgress } from "./fetch-progress";
import { bindSidebar } from "./app/sidebar";
import { bindTaskSelect } from "./app/task-select";
import { bindPromptControls } from "./app/prompt-panel";
import { bindRunButton } from "./app/run-controller";
import { bindResultClearButton } from "./app/result-display";
import { initLangSwitcher } from "./app/lang";
import { showAbout } from "./app/about";
import { bootWasm, renderImagePresets } from "./app/boot";

/** Localized task name used by the wasm-load log line. */
function localizedTaskName(task: string): string {
  return t(`task.name.${task}`);
}

/** Wires the About button in the top bar to open the About dialog. */
function bindAbout(): void {
  const btn = document.getElementById("about-btn");
  btn?.addEventListener("click", showAbout);
}

function boot(): void {
  setStatus("busy", t("status.loading"));
  taskDesc.textContent = "";
  hideProgress(modelProgress, modelProgressLabel);
  hideProgress(imageProgress, imageProgressLabel);

  applyI18n();
  initLangSwitcher();
  bindAbout();
  bindSidebar(log);
  bindTaskSelect(log);
  bindPromptControls(() => log);
  bindResultClearButton();
  bindRunButton();

  void bootWasm(localizedTaskName);
  renderImagePresets();
}

boot();
