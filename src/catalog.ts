// Preset catalogs for models and images. All model presets are the n-size
// checkpoints shipped under `/public/weights/` (so the build is fully static
// — no external CDN or proxy needed). Users can still load any URL or size via
// "from URL". Sample images ship under `/public/images/`; the "from URL"
// default points at the same local image path (no external CDN).

import type { TaskKind } from "../wasm-types";

/**
 * Resolves a public-asset path against the configured build base, so the build
 * runs under any sub-path (e.g. GitHub project Pages). `import.meta.env.BASE_URL`
 * is set by Vite from `base` (here `"./"`); it always ends with a slash, and
 * `asset` never starts with one, so no separator is needed.
 */
function assetUrl(asset: string): string {
  return `${import.meta.env.BASE_URL}${asset}`;
}

/** Map a task to its bundled n-size `.pt` weight under /public/weights/. */
function weightFile(task: TaskKind): string {
  return `${taskStem(task)}.pt`;
}

/** Filename stem for a task at n-size, e.g. `yolo26n-seg`, `yolo26n`. */
function taskStem(task: TaskKind): string {
  switch (task) {
    case "detect":
      return "yolo26n";
    case "segment":
      return "yolo26n-seg";
    case "semantic":
      return "yolo26n-sem";
    case "classify":
      return "yolo26n-cls";
    case "pose":
      return "yolo26n-pose";
    case "obb":
      return "yolo26n-obb";
    case "yoloe-visual":
      return "yoloe-26n-seg";
    case "yoloe-pf":
      return "yoloe-26n-seg-pf";
  }
}

export interface PresetModel {
  id: string;
  label: string;
  task: TaskKind;
  /** Same-origin path used for auto-loading (CORS-free). */
  url: string;
  /** URL shown in the "from URL" field (same as `url` for the local preset). */
  upstreamUrl: string;
}

/** The single n-size preset for a task. */
export function presetForTask(task: TaskKind): PresetModel {
  const file = weightFile(task);
  const url = assetUrl(`weights/${file}`);
  return {
    id: `${task}-n`,
    label: file,
    task,
    url,
    upstreamUrl: url,
  };
}

export interface PresetImage {
  id: string;
  label: string;
  /** Local path used for the "preset" source (served from /public/images). */
  url: string;
  /** Real, CORS-loadable upstream URL shown in the "from URL" field. */
  upstreamUrl: string;
}

/**
 * Built-in sample images. `url` is the local path (served from /public/images);
 * `upstreamUrl` is the same local path, pre-filled into the "from URL" field as
 * a sane default (no external CDN — the page is fully static).
 */
export const PRESET_IMAGES: PresetImage[] = [
  {
    id: "bus",
    label: "bus.jpg",
    url: assetUrl("images/bus.jpg"),
    upstreamUrl: assetUrl("images/bus.jpg"),
  },
  {
    id: "boats",
    label: "boats.jpg",
    url: assetUrl("images/boats.jpg"),
    upstreamUrl: assetUrl("images/boats.jpg"),
  },
];
