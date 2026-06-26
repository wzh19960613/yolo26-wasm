// Language switcher: the flag indicator, applying translations to the DOM, and
// re-rendering the task dropdown + option labels after a switch. The persisted
// choice and the dictionary live in `i18n.ts`.

import { applyI18n, currentLang, setLang, t, type Lang } from "../i18n";
import { state } from "../state";
import { langSelect, renderOptions, taskDesc } from "../ui";
import { relabelTaskOptions } from "./task-select";

const langFlag = document.getElementById("lang-flag") as HTMLSpanElement | null;

/** Sets the flag emoji next to the language picker. */
function updateLangFlag(): void {
  if (langFlag) langFlag.textContent = currentLang() === "zh" ? "🇨🇳" : "🇺🇸";
}

/** Initializes the picker to the active language and wires its change handler. */
export function initLangSwitcher(): void {
  langSelect.value = currentLang();
  updateLangFlag();
  langSelect.addEventListener("change", () => {
    setLang(langSelect.value as Lang);
    updateLangFlag();
    applyI18n();
    relabelTaskOptions();
    if (state.task) taskDesc.textContent = t(`task.desc.${state.task}`);
    renderOptions();
  });
}
