// Sidebar source-switch wiring: model + image source dropdowns toggle their
// URL/file/preset rows, and the load buttons/inputs hand off to the loaders.
// Kept separate from the loaders themselves so each is a thin event binder.

import { tf } from "../i18n";
import { PRESET_IMAGES } from "../catalog";
import {
  imageCorsHint, imageFile, imageLoadBtn, imagePresetRow, imageSelect,
  imageSource, imageUrl, imageUrlRow, imageFileRow, modelCorsHint, modelFile,
  modelFileRow, modelLoadBtn, modelSource, modelUrl, modelUrlRow,
} from "../ui";
import { loadModelFromFile, loadModelFromUrl } from "./model-loader";
import { loadImageFromFile, loadImageFromUrl, loadImageFromUrlWithProgress } from "./image-loader";

type Logger = (line: string) => void;

/** Wires every model/image source control to its loader. */
export function bindSidebar(log: Logger): void {
  // --- model ---
  modelSource.addEventListener("change", () => {
    const src = modelSource.value;
    modelUrlRow.hidden = src !== "url";
    modelCorsHint.hidden = src !== "url";
    modelFileRow.hidden = src !== "file";
  });
  const submitModelUrl = () => {
    const url = modelUrl.value.trim();
    if (url) void loadModelFromUrl(url, tf("log.model_source_url", { url }), log);
  };
  modelUrl.addEventListener("change", submitModelUrl);
  modelLoadBtn.addEventListener("click", submitModelUrl);
  modelFile.addEventListener("change", () => { void loadModelFromFile(log); });

  // --- image ---
  imageSource.addEventListener("change", () => {
    const src = imageSource.value;
    imagePresetRow.hidden = src !== "preset";
    imageUrlRow.hidden = src !== "url";
    imageCorsHint.hidden = src !== "url";
    imageFileRow.hidden = src !== "file";
  });
  imageSelect.addEventListener("change", () => {
    const localUrl = imageSelect.value;
    const preset = PRESET_IMAGES.find((p) => p.url === localUrl);
    imageUrl.value = preset?.upstreamUrl ?? localUrl;
    void loadImageFromUrl(localUrl, localUrl, log);
  });
  const submitImageUrl = () => {
    const url = imageUrl.value.trim();
    if (url) void loadImageFromUrlWithProgress(url, log);
  };
  imageUrl.addEventListener("change", submitImageUrl);
  imageLoadBtn.addEventListener("click", submitImageUrl);
  imageFile.addEventListener("change", () => {
    const file = imageFile.files?.[0];
    if (file) void loadImageFromFile(file, log);
  });
}
