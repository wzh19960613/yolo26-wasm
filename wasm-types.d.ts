// Type declarations for the wasm-pack web output. The actual module is built by
// `build-wasm.sh` into `src/wasm/yolo26.js` and dynamically imported at runtime,
// so these signatures mirror the `#[wasm_bindgen]` exports in `src/wasm/*.rs`.
// Keep them in sync when the Rust API changes. A sibling `src/wasm/yolo26.d.ts`
// re-exports this interface so `import("./wasm/yolo26.js")` type-checks.

export type Scale = "N" | "S" | "M" | "L" | "X";
export type MatchMetric = "Iou" | "Ios";
export type MergeStrategy = "Nms" | "GreedyNmm";
export type TaskKind =
  | "detect"
  | "segment"
  | "semantic"
  | "classify"
  | "pose"
  | "obb"
  | "yoloe-visual"
  | "yoloe-pf";

export interface Config {
  new (task: TaskKind): Config;
  withTask(task: TaskKind): Config;
  withScale(scale: Scale): Config;
  withInputSize(size: number): Config;
  withLabelsCount(n: number): Config;
  withKeypointsCount(n: number): Config;
  withCpuDevice(): Config;
  withCudaDevice(index: number): Config;
  withMetalDevice(index: number): Config;
  readonly taskKind: string;
  readonly deviceKind: string;
  readonly deviceIndex: number;
}

export interface FilterOption {
  new (confidenceThreshold: number): FilterOption;
  defaultConfig(): FilterOption;
  withClasses(classes: number[]): FilterOption;
}

export interface MaskOption {
  new (highResolution: boolean): MaskOption;
  defaultConfig(): MaskOption;
}

export interface SahiOptions {
  new (
    sliceWidth: number,
    sliceHeight: number,
    overlapWidthRatio: number,
    overlapHeightRatio: number,
    includeFullImage: boolean,
    mergeStrategy: MergeStrategy,
    matchMetric: MatchMetric,
    matchThreshold: number,
    classAgnostic: boolean,
  ): SahiOptions;
  defaultConfig(): SahiOptions;
}

export interface Detection {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly confidence: number;
  readonly classId: number;
}
export interface Detections {
  len(): number;
  isEmpty(): boolean;
  get(i: number): Detection;
  toFlatArray(): Float32Array;
}
export interface DetectModel {
  new (bytes: Uint8Array, config: Config): DetectModel;
  predict_rgb(pixels: Uint8Array, w: number, h: number, f: FilterOption): Detections;
  predict_rgba(pixels: Uint8Array, w: number, h: number, f: FilterOption): Detections;
  predict_sahi_rgb(
    pixels: Uint8Array,
    w: number,
    h: number,
    f: FilterOption,
    s: SahiOptions,
  ): Detections;
  predict_sahi_rgba(
    pixels: Uint8Array,
    w: number,
    h: number,
    f: FilterOption,
    s: SahiOptions,
  ): Detections;
}

export interface Segment {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly confidence: number;
  readonly classId: number;
  readonly maskWidth: number;
  readonly maskHeight: number;
  toMaskArray(): Uint8Array;
}
export interface Segments {
  len(): number;
  isEmpty(): boolean;
  get(i: number): Segment;
}
export interface SegmentModel {
  new (bytes: Uint8Array, config: Config): SegmentModel;
  predict_rgb(
    pixels: Uint8Array,
    w: number,
    h: number,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
  predict_rgba(
    pixels: Uint8Array,
    w: number,
    h: number,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
}

export interface SemanticMap {
  readonly width: number;
  readonly height: number;
  readonly classCount: number;
  classAt(x: number, y: number): number;
  toClassArray(): Uint32Array;
}
export interface SemanticModel {
  new (bytes: Uint8Array, config: Config): SemanticModel;
  predict_rgb(pixels: Uint8Array, w: number, h: number, m: MaskOption): SemanticMap;
  predict_rgba(pixels: Uint8Array, w: number, h: number, m: MaskOption): SemanticMap;
}

export interface Classification {
  readonly classId: number;
  readonly confidence: number;
}
export interface Classifications {
  len(): number;
  isEmpty(): boolean;
  get(i: number): Classification;
  toFlatArray(): Float32Array;
}
export interface ClassifyModel {
  new (bytes: Uint8Array, config: Config): ClassifyModel;
  predict_rgb(pixels: Uint8Array, w: number, h: number): Classifications;
  predict_rgba(pixels: Uint8Array, w: number, h: number): Classifications;
}

export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly confidence: number;
  readonly classId: number;
  readonly keypointsCount: number;
  toKeypointsArray(): Float32Array;
}
export interface Poses {
  len(): number;
  isEmpty(): boolean;
  get(i: number): Pose;
}
export interface PoseModel {
  new (bytes: Uint8Array, config: Config): PoseModel;
  predict_rgb(pixels: Uint8Array, w: number, h: number, f: FilterOption): Poses;
  predict_rgba(pixels: Uint8Array, w: number, h: number, f: FilterOption): Poses;
}

export interface Obb {
  readonly centerX: number;
  readonly centerY: number;
  readonly width: number;
  readonly height: number;
  readonly angle: number;
  readonly confidence: number;
  readonly classId: number;
}
export interface Obbs {
  len(): number;
  isEmpty(): boolean;
  get(i: number): Obb;
  toFlatArray(): Float32Array;
}
export interface ObbModel {
  new (bytes: Uint8Array, config: Config): ObbModel;
  predict_rgb(pixels: Uint8Array, w: number, h: number, f: FilterOption): Obbs;
  predict_rgba(pixels: Uint8Array, w: number, h: number, f: FilterOption): Obbs;
}

export interface YoloeVisualModel {
  new (bytes: Uint8Array, config: Config): YoloeVisualModel;
  predict_visual_boxes_rgb(
    pixels: Uint8Array,
    w: number,
    h: number,
    boxPrompts: Float32Array,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
  predict_visual_boxes_rgba(
    pixels: Uint8Array,
    w: number,
    h: number,
    boxPrompts: Float32Array,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
  /** Mask-source path. `maskData` is flat `[n * maskH * maskW]` bytes. */
  predict_visual_masks_rgb(
    pixels: Uint8Array,
    w: number,
    h: number,
    maskData: Uint8Array,
    maskW: number,
    maskH: number,
    nPrompts: number,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
  /** Mask-source path, RGBA variant (alpha discarded). */
  predict_visual_masks_rgba(
    pixels: Uint8Array,
    w: number,
    h: number,
    maskData: Uint8Array,
    maskW: number,
    maskH: number,
    nPrompts: number,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
  /** Cross-image: encode box prompts on a reference image (RGB). Returns class count. */
  encode_ref_image_boxes_rgb(
    refPixels: Uint8Array,
    refW: number,
    refH: number,
    boxPrompts: Float32Array,
  ): number;
  /** Cross-image: encode box prompts (RGBA). */
  encode_ref_image_boxes_rgba(
    refPixels: Uint8Array,
    refW: number,
    refH: number,
    boxPrompts: Float32Array,
  ): number;
  /** Cross-image: encode mask prompts on a reference image (RGB). Returns class count. */
  encode_ref_image_masks_rgb(
    refPixels: Uint8Array,
    refW: number,
    refH: number,
    maskData: Uint8Array,
    maskW: number,
    maskH: number,
    nPrompts: number,
  ): number;
  /** Cross-image: encode mask prompts (RGBA). */
  encode_ref_image_masks_rgba(
    refPixels: Uint8Array,
    refW: number,
    refH: number,
    maskData: Uint8Array,
    maskW: number,
    maskH: number,
    nPrompts: number,
  ): number;
  /** Cross-image: predict on a target image using the encoded session (RGB). */
  predict_cross_image_rgb(
    targetPixels: Uint8Array,
    targetW: number,
    targetH: number,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
  /** Cross-image: predict on a target image (RGBA). */
  predict_cross_image_rgba(
    targetPixels: Uint8Array,
    targetW: number,
    targetH: number,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
}

export interface YoloePromptFreeModel {
  new (bytes: Uint8Array, config: Config): YoloePromptFreeModel;
  vocabSize(): number;
  vocabName(classId: number): string | null;
  predict_prompt_free_rgb(
    pixels: Uint8Array,
    w: number,
    h: number,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
  predict_prompt_free_rgba(
    pixels: Uint8Array,
    w: number,
    h: number,
    f: FilterOption,
    m: MaskOption,
  ): Segments;
}

export interface WasmModule {
  /** wasm-pack web target's `init` (default export) — call to instantiate. */
  default?: (module_or_path?: string | URL | Request | object) => Promise<unknown>;
  /**
   * Returns class names for a checkpoint byte buffer + task. Resolution order:
   * `.pt` embedded names → built-in dataset vocabulary → error.
   */
  classNames?: (bytes: Uint8Array, task: string) => string[];
  Config: Config;
  FilterOption: FilterOption;
  MaskOption: MaskOption;
  Scale?: unknown;
  MatchMetric?: unknown;
  MergeStrategy?: unknown;
  SahiOptions?: SahiOptions;
  DetectModel?: DetectModel;
  SegmentModel?: SegmentModel;
  SemanticModel?: SemanticModel;
  ClassifyModel?: ClassifyModel;
  PoseModel?: PoseModel;
  ObbModel?: ObbModel;
  YoloeVisualModel?: YoloeVisualModel;
  YoloePromptFreeModel?: YoloePromptFreeModel;
}
