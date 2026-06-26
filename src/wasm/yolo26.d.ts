/* tslint:disable */
/* eslint-disable */

/**
 * One classification score returned by the WASM API.
 */
export class Classification {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns the numeric class id.
     */
    readonly classId: number;
    /**
     * Returns the class probability in `[0, 1]`.
     */
    readonly confidence: number;
}

/**
 * Indexed classification collection returned by the WASM API.
 */
export class Classifications {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns one class score by index.
     */
    get(index: number): Classification;
    /**
     * Returns whether the collection is empty.
     */
    isEmpty(): boolean;
    /**
     * Returns the number of class scores.
     */
    len(): number;
    /**
     * Returns a flat `[class_id, confidence, ...]` vector, sorted by
     * descending confidence.
     */
    toFlatArray(): Float32Array;
}

/**
 * Loads SafeTensors/`.pt` bytes into an opaque classification model.
 */
export class ClassifyModel {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Creates a classification model from in-memory checkpoint bytes.
     */
    constructor(bytes: Uint8Array, config: Config);
    /**
     * Runs image classification on an RGB pixel buffer, returning every class
     * score sorted by descending confidence.
     */
    predict_rgb(pixels: Uint8Array, width: number, height: number): Classifications;
    /**
     * Runs image classification on an RGBA pixel buffer (alpha discarded).
     */
    predict_rgba(pixels: Uint8Array, width: number, height: number): Classifications;
}

/**
 * JS-facing model configuration that resolves to a native task config.
 *
 * Holds the serializable selection (task kind, scale, square input size, label
 * count, keypoint count and a [`DeviceSpec`]) so it can live on the JS side
 * without a backend-specific candle device handle.
 */
export class Config {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Creates a model config for the given task with CPU device and sensible
     * defaults. `task` is one of `"detect"`, `"segment"`, `"semantic"`,
     * `"classify"`, `"pose"`, `"obb"`, `"yoloe-visual"`, `"yoloe-pf"`.
     */
    constructor(task: string);
    /**
     * Returns a copy configured to run on the CPU.
     */
    withCpuDevice(): Config;
    /**
     * Returns a copy configured to run on a CUDA device by index.
     */
    withCudaDevice(index: number): Config;
    /**
     * Returns a copy with the given square input size.
     */
    withInputSize(input_size: number): Config;
    /**
     * Returns a copy with the given keypoint count (pose only).
     */
    withKeypointsCount(keypoints_count: number): Config;
    /**
     * Returns a copy with the given class label count.
     */
    withLabelsCount(labels_count: number): Config;
    /**
     * Returns a copy configured to run on a Metal device by index.
     */
    withMetalDevice(index: number): Config;
    /**
     * Returns a copy with the given model scale.
     */
    withScale(scale: Scale): Config;
    /**
     * Returns a copy configured for a different task.
     */
    withTask(task: string): Config;
    /**
     * Returns the device index (0 for CPU).
     */
    readonly deviceIndex: number;
    /**
     * Returns the device kind as a string ("cpu", "cuda", or "metal").
     */
    readonly deviceKind: string;
    /**
     * Returns the task kind as its stable lowercase name.
     */
    readonly taskKind: string;
}

/**
 * Loads SafeTensors/`.pt` bytes into an opaque detection model.
 */
export class DetectModel {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Creates a detection model from in-memory checkpoint bytes.
     */
    constructor(bytes: Uint8Array, config: Config);
    /**
     * Runs detection on an RGB pixel buffer.
     */
    predict_rgb(pixels: Uint8Array, width: number, height: number, inference: FilterOption): Detections;
    /**
     * Runs detection on an RGBA pixel buffer (alpha discarded).
     */
    predict_rgba(pixels: Uint8Array, width: number, height: number, inference: FilterOption): Detections;
    /**
     * Runs SAHI sliced detection on an RGB pixel buffer.
     */
    predict_sahi_rgb(pixels: Uint8Array, width: number, height: number, inference: FilterOption, sahi: SahiOptions): Detections;
    /**
     * Runs SAHI sliced detection on an RGBA pixel buffer (alpha discarded).
     */
    predict_sahi_rgba(pixels: Uint8Array, width: number, height: number, inference: FilterOption, sahi: SahiOptions): Detections;
}

/**
 * One detection returned by the WASM API.
 */
export class Detection {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns the numeric class id.
     */
    readonly classId: number;
    /**
     * Returns the detection confidence.
     */
    readonly confidence: number;
    /**
     * Returns the box height.
     */
    readonly height: number;
    /**
     * Returns the box width.
     */
    readonly width: number;
    /**
     * Returns the left coordinate.
     */
    readonly x: number;
    /**
     * Returns the top coordinate.
     */
    readonly y: number;
}

/**
 * Indexed detection collection returned by the WASM API.
 */
export class Detections {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns one detection by index.
     */
    get(index: number): Detection;
    /**
     * Returns whether the collection is empty.
     */
    isEmpty(): boolean;
    /**
     * Returns the number of detections.
     */
    len(): number;
    /**
     * Returns a flat `[x, y, width, height, confidence, class_id, ...]` vector.
     */
    toFlatArray(): Float32Array;
}

/**
 * Confidence and class filtering options.
 */
export class FilterOption {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns the default prediction options.
     */
    static defaultConfig(): FilterOption;
    /**
     * Creates prediction options.
     */
    constructor(confidence_threshold: number);
    /**
     * Returns a copy restricted to the given class ids (empty keeps all).
     */
    withClasses(classes: Uint32Array): FilterOption;
    /**
     * Class ids to keep. Empty means all classes are allowed.
     */
    class_filter: Uint32Array;
    /**
     * Minimum confidence score kept in decoded detection-like results. Defaults to 0.25.
     */
    confidence_threshold: number;
}

/**
 * Mask resolution options for segmentation tasks.
 */
export class MaskOption {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns the default mask option.
     */
    static defaultConfig(): MaskOption;
    /**
     * Creates a mask-resolution option (`high_resolution=true` returns masks at
     * source-image resolution).
     */
    constructor(high_resolution: boolean);
    /**
     * Whether masks are returned at source-image resolution.
     */
    high_resolution: boolean;
}

/**
 * Overlap metric used when merging detections across slices.
 */
export enum MatchMetric {
    /**
     * Intersection over union.
     */
    Iou = 0,
    /**
     * Intersection over smaller box area.
     */
    Ios = 1,
}

/**
 * Strategy used to merge overlapping slice detections.
 */
export enum MergeStrategy {
    /**
     * Non-maximum suppression keeps the highest-confidence detection.
     */
    Nms = 0,
    /**
     * Greedy non-maximum merging combines overlapping detections.
     */
    GreedyNmm = 1,
}

/**
 * One oriented bounding-box prediction returned by the WASM API.
 */
export class Obb {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns the rotation angle in radians.
     */
    readonly angle: number;
    /**
     * Returns the center x coordinate.
     */
    readonly centerX: number;
    /**
     * Returns the center y coordinate.
     */
    readonly centerY: number;
    /**
     * Returns the numeric class id.
     */
    readonly classId: number;
    /**
     * Returns the detection confidence.
     */
    readonly confidence: number;
    /**
     * Returns the box height.
     */
    readonly height: number;
    /**
     * Returns the box width.
     */
    readonly width: number;
}

/**
 * Loads SafeTensors/`.pt` bytes into an opaque OBB model.
 */
export class ObbModel {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Creates an OBB model from in-memory checkpoint bytes.
     */
    constructor(bytes: Uint8Array, config: Config);
    /**
     * Runs oriented bounding-box detection on an RGB pixel buffer.
     */
    predict_rgb(pixels: Uint8Array, width: number, height: number, filter: FilterOption): Obbs;
    /**
     * Runs oriented bounding-box detection on an RGBA pixel buffer.
     */
    predict_rgba(pixels: Uint8Array, width: number, height: number, filter: FilterOption): Obbs;
}

/**
 * Indexed OBB collection returned by the WASM API.
 */
export class Obbs {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns one oriented box by index.
     */
    get(index: number): Obb;
    /**
     * Returns whether the collection is empty.
     */
    isEmpty(): boolean;
    /**
     * Returns the number of oriented boxes.
     */
    len(): number;
    /**
     * Returns a flat `[centerX, centerY, width, height, angle, confidence,
     * classId, ...]` vector.
     */
    toFlatArray(): Float32Array;
}

/**
 * One pose/keypoint prediction returned by the WASM API.
 */
export class Pose {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns a flat keypoint vector. Each keypoint contributes either
     * `[x, y, visibility]` (when the model predicts visibility) or `[x, y]`.
     */
    toKeypointsArray(): Float32Array;
    /**
     * Returns the numeric class id.
     */
    readonly classId: number;
    /**
     * Returns the instance confidence.
     */
    readonly confidence: number;
    /**
     * Returns the box height.
     */
    readonly height: number;
    /**
     * Returns the number of keypoints.
     */
    readonly keypointsCount: number;
    /**
     * Returns the box width.
     */
    readonly width: number;
    /**
     * Returns the box left coordinate.
     */
    readonly x: number;
    /**
     * Returns the box top coordinate.
     */
    readonly y: number;
}

/**
 * Loads SafeTensors/`.pt` bytes into an opaque pose model.
 */
export class PoseModel {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Creates a pose model from in-memory checkpoint bytes.
     */
    constructor(bytes: Uint8Array, config: Config);
    /**
     * Runs pose/keypoint estimation on an RGB pixel buffer.
     */
    predict_rgb(pixels: Uint8Array, width: number, height: number, filter: FilterOption): Poses;
    /**
     * Runs pose/keypoint estimation on an RGBA pixel buffer (alpha discarded).
     */
    predict_rgba(pixels: Uint8Array, width: number, height: number, filter: FilterOption): Poses;
}

/**
 * Indexed pose collection returned by the WASM API.
 */
export class Poses {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns one pose by index.
     */
    get(index: number): Pose;
    /**
     * Returns whether the collection is empty.
     */
    isEmpty(): boolean;
    /**
     * Returns the number of poses.
     */
    len(): number;
}

/**
 * Options controlling sliced inference and merge behavior.
 */
export class SahiOptions {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns the default SAHI config.
     */
    static defaultConfig(): SahiOptions;
    /**
     * Creates a SAHI sliced-inference config.
     */
    constructor(slice_width: number, slice_height: number, overlap_width_ratio: number, overlap_height_ratio: number, include_full_image: boolean, merge_strategy: MergeStrategy, match_metric: MatchMetric, match_threshold: number, class_agnostic: boolean);
    /**
     * Whether detections of different classes can be merged.
     */
    class_agnostic: boolean;
    /**
     * Whether to also run detection on the full image.
     */
    include_full_image: boolean;
    /**
     * Metric used to decide whether two detections match.
     */
    match_metric: MatchMetric;
    /**
     * Minimum match metric value required for merging.
     */
    match_threshold: number;
    /**
     * Merge strategy applied to detections from all slices.
     */
    merge_strategy: MergeStrategy;
    /**
     * Vertical overlap ratio between adjacent slices.
     */
    overlap_height_ratio: number;
    /**
     * Horizontal overlap ratio between adjacent slices.
     */
    overlap_width_ratio: number;
    /**
     * Requested slice height in pixels.
     */
    slice_height: number;
    /**
     * Requested slice width in pixels.
     */
    slice_width: number;
}

/**
 * YOLO26 model scale variant.
 */
export enum Scale {
    /**
     * Nano model.
     */
    N = 0,
    /**
     * Small model.
     */
    S = 1,
    /**
     * Medium model.
     */
    M = 2,
    /**
     * Large model.
     */
    L = 3,
    /**
     * Extra-large model.
     */
    X = 4,
}

/**
 * One instance-segmentation prediction returned by the WASM API.
 */
export class Segment {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns the binary mask as a `Uint8Array` (1 where the pixel belongs to
     * the instance, 0 otherwise), row-major `[height * width]`.
     */
    toMaskArray(): Uint8Array;
    /**
     * Returns the numeric class id.
     */
    readonly classId: number;
    /**
     * Returns the instance confidence.
     */
    readonly confidence: number;
    /**
     * Returns the box height.
     */
    readonly height: number;
    /**
     * Returns the mask height in pixels.
     */
    readonly maskHeight: number;
    /**
     * Returns the mask width in pixels.
     */
    readonly maskWidth: number;
    /**
     * Returns the box width.
     */
    readonly width: number;
    /**
     * Returns the box left coordinate.
     */
    readonly x: number;
    /**
     * Returns the box top coordinate.
     */
    readonly y: number;
}

/**
 * Loads SafeTensors/`.pt` bytes into an opaque segmentation model.
 */
export class SegmentModel {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Creates a segmentation model from in-memory checkpoint bytes.
     */
    constructor(bytes: Uint8Array, config: Config);
    /**
     * Runs instance segmentation on an RGB pixel buffer.
     */
    predict_rgb(pixels: Uint8Array, width: number, height: number, filter: FilterOption, mask: MaskOption): Segments;
    /**
     * Runs instance segmentation on an RGBA pixel buffer (alpha discarded).
     */
    predict_rgba(pixels: Uint8Array, width: number, height: number, filter: FilterOption, mask: MaskOption): Segments;
}

/**
 * Indexed segmentation collection returned by the WASM API.
 */
export class Segments {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns one segment by index.
     */
    get(index: number): Segment;
    /**
     * Returns whether the collection is empty.
     */
    isEmpty(): boolean;
    /**
     * Returns the number of segments.
     */
    len(): number;
}

/**
 * Semantic-segmentation argmax map returned by the WASM API.
 */
export class SemanticMap {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Returns the argmax class id at a single pixel.
     */
    class_at(x: number, y: number): number;
    /**
     * Returns the full argmax class map as `Uint32Array`, row-major
     * `[height * width]` class ids.
     */
    toClassArray(): Uint32Array;
    /**
     * Returns the number of classes the model discriminates.
     */
    readonly classCount: number;
    /**
     * Returns the map height in pixels.
     */
    readonly height: number;
    /**
     * Returns the map width in pixels.
     */
    readonly width: number;
}

/**
 * Loads SafeTensors/`.pt` bytes into an opaque semantic model.
 */
export class SemanticModel {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Creates a semantic model from in-memory checkpoint bytes.
     */
    constructor(bytes: Uint8Array, config: Config);
    /**
     * Runs semantic segmentation on an RGB pixel buffer.
     */
    predict_rgb(pixels: Uint8Array, width: number, height: number, mask: MaskOption): SemanticMap;
    /**
     * Runs semantic segmentation on an RGBA pixel buffer (alpha discarded).
     */
    predict_rgba(pixels: Uint8Array, width: number, height: number, mask: MaskOption): SemanticMap;
}

/**
 * Loads SafeTensors/`.pt` bytes into an opaque YOLOE prompt-free model.
 */
export class YoloePromptFreeModel {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Creates a YOLOE prompt-free model from in-memory checkpoint bytes.
     */
    constructor(bytes: Uint8Array, config: Config);
    /**
     * Runs prompt-free LRPC segmentation on an RGB pixel buffer, using the
     * built-in 4585-entry vocabulary as the class set.
     */
    predict_prompt_free_rgb(pixels: Uint8Array, width: number, height: number, filter: FilterOption, mask: MaskOption): Segments;
    /**
     * Runs prompt-free LRPC segmentation on an RGBA pixel buffer.
     */
    predict_prompt_free_rgba(pixels: Uint8Array, width: number, height: number, filter: FilterOption, mask: MaskOption): Segments;
    /**
     * Returns the display name of a prompt-free class id, or `null` if out of
     * range. Class ids index the built-in 4585-entry `LRPC_VOCAB`.
     */
    static vocabName(class_id: number): string | undefined;
    /**
     * Returns the number of classes in the built-in LRPC vocabulary.
     */
    static vocabSize(): number;
}

/**
 * Loads SafeTensors/`.pt` bytes into an opaque YOLOE visual-prompt model.
 */
export class YoloeVisualModel {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Encodes box prompts on a reference image into a reusable session (RGB).
     * After this, call `predict_cross_image_*` on any target image.
     */
    encode_ref_image_boxes_rgb(ref_pixels: Uint8Array, ref_w: number, ref_h: number, box_prompts: Float32Array): number;
    /**
     * Encodes box prompts on a reference image (RGBA, alpha discarded).
     */
    encode_ref_image_boxes_rgba(ref_pixels: Uint8Array, ref_w: number, ref_h: number, box_prompts: Float32Array): number;
    /**
     * Encodes mask prompts on a reference image into a reusable session (RGB).
     */
    encode_ref_image_masks_rgb(ref_pixels: Uint8Array, ref_w: number, ref_h: number, mask_data: Uint8Array, mask_w: number, mask_h: number, n_prompts: number): number;
    /**
     * Encodes mask prompts on a reference image (RGBA, alpha discarded).
     */
    encode_ref_image_masks_rgba(ref_pixels: Uint8Array, ref_w: number, ref_h: number, mask_data: Uint8Array, mask_w: number, mask_h: number, n_prompts: number): number;
    /**
     * Creates a YOLOE visual model from in-memory checkpoint bytes.
     */
    constructor(bytes: Uint8Array, config: Config);
    /**
     * Cross-image prediction on a target image using the encoded session
     * from a prior `encode_ref_image_*` call (RGB).
     */
    predict_cross_image_rgb(target_pixels: Uint8Array, target_w: number, target_h: number, filter: FilterOption, mask: MaskOption): Segments;
    /**
     * Cross-image prediction (RGBA, alpha discarded).
     */
    predict_cross_image_rgba(target_pixels: Uint8Array, target_w: number, target_h: number, filter: FilterOption, mask: MaskOption): Segments;
    /**
     * Intra-image box-prompt segmentation (RGB).
     */
    predict_visual_boxes_rgb(pixels: Uint8Array, width: number, height: number, box_prompts: Float32Array, filter: FilterOption, mask: MaskOption): Segments;
    /**
     * Intra-image box-prompt segmentation (RGBA, alpha discarded).
     */
    predict_visual_boxes_rgba(pixels: Uint8Array, width: number, height: number, box_prompts: Float32Array, filter: FilterOption, mask: MaskOption): Segments;
    /**
     * Intra-image mask-prompt segmentation (RGB).
     */
    predict_visual_masks_rgb(pixels: Uint8Array, width: number, height: number, mask_data: Uint8Array, mask_w: number, mask_h: number, n_prompts: number, filter: FilterOption, mask: MaskOption): Segments;
    /**
     * Intra-image mask-prompt segmentation (RGBA, alpha discarded).
     */
    predict_visual_masks_rgba(pixels: Uint8Array, width: number, height: number, mask_data: Uint8Array, mask_w: number, mask_h: number, n_prompts: number, filter: FilterOption, mask: MaskOption): Segments;
}

/**
 * Returns the class names for a checkpoint byte buffer + task.
 *
 * Resolution order (checkpoint-embedded names win, so custom-dataset
 * checkpoints keep their real classes):
 * 1. `.pt` checkpoint `names` — unless they are ImageNet WordNet IDs
 *    (`n03769881`), which are not useful to display. Detecting WordNet IDs
 *    lets custom classify checkpoints (real class names) still win.
 * 2. Built-in dataset vocabulary matching the task (`default_labels` /
 *    `yoloe-pf`), used when there are no usable `.pt` names, or when those
 *    names were WordNet IDs. The built-in vocab is always preferred for
 *    `yoloe-pf` (its fixed `LRPC_VOCAB`).
 * 3. Empty `Vec<String>` if neither is available.
 *
 * Returns a flat `[name0, name1, ...]` array; index into it by `class_id`.
 * For YOLOE prompt-free this returns the 4585-entry `LRPC_VOCAB`; for
 * YOLOE visual it returns empty (classes are caller-defined).
 */
export function classNames(bytes: Uint8Array, task: string): string[];

/**
 * Installs panic reporting hooks for browser console diagnostics.
 */
export function start(): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_classification_free: (a: number, b: number) => void;
    readonly __wbg_classifications_free: (a: number, b: number) => void;
    readonly __wbg_classifymodel_free: (a: number, b: number) => void;
    readonly __wbg_config_free: (a: number, b: number) => void;
    readonly __wbg_detections_free: (a: number, b: number) => void;
    readonly __wbg_detectmodel_free: (a: number, b: number) => void;
    readonly __wbg_filteroption_free: (a: number, b: number) => void;
    readonly __wbg_get_filteroption_class_filter: (a: number) => [number, number];
    readonly __wbg_get_filteroption_confidence_threshold: (a: number) => number;
    readonly __wbg_get_maskoption_high_resolution: (a: number) => number;
    readonly __wbg_get_sahioptions_class_agnostic: (a: number) => number;
    readonly __wbg_get_sahioptions_include_full_image: (a: number) => number;
    readonly __wbg_get_sahioptions_match_metric: (a: number) => number;
    readonly __wbg_get_sahioptions_match_threshold: (a: number) => number;
    readonly __wbg_get_sahioptions_merge_strategy: (a: number) => number;
    readonly __wbg_get_sahioptions_overlap_width_ratio: (a: number) => number;
    readonly __wbg_get_sahioptions_slice_height: (a: number) => number;
    readonly __wbg_get_sahioptions_slice_width: (a: number) => number;
    readonly __wbg_maskoption_free: (a: number, b: number) => void;
    readonly __wbg_obb_free: (a: number, b: number) => void;
    readonly __wbg_obbmodel_free: (a: number, b: number) => void;
    readonly __wbg_obbs_free: (a: number, b: number) => void;
    readonly __wbg_pose_free: (a: number, b: number) => void;
    readonly __wbg_posemodel_free: (a: number, b: number) => void;
    readonly __wbg_poses_free: (a: number, b: number) => void;
    readonly __wbg_segment_free: (a: number, b: number) => void;
    readonly __wbg_segmentmodel_free: (a: number, b: number) => void;
    readonly __wbg_segments_free: (a: number, b: number) => void;
    readonly __wbg_semanticmap_free: (a: number, b: number) => void;
    readonly __wbg_semanticmodel_free: (a: number, b: number) => void;
    readonly __wbg_set_filteroption_class_filter: (a: number, b: number, c: number) => void;
    readonly __wbg_set_filteroption_confidence_threshold: (a: number, b: number) => void;
    readonly __wbg_set_maskoption_high_resolution: (a: number, b: number) => void;
    readonly __wbg_set_sahioptions_class_agnostic: (a: number, b: number) => void;
    readonly __wbg_set_sahioptions_include_full_image: (a: number, b: number) => void;
    readonly __wbg_set_sahioptions_match_metric: (a: number, b: number) => void;
    readonly __wbg_set_sahioptions_match_threshold: (a: number, b: number) => void;
    readonly __wbg_set_sahioptions_merge_strategy: (a: number, b: number) => void;
    readonly __wbg_set_sahioptions_overlap_width_ratio: (a: number, b: number) => void;
    readonly __wbg_set_sahioptions_slice_height: (a: number, b: number) => void;
    readonly __wbg_set_sahioptions_slice_width: (a: number, b: number) => void;
    readonly __wbg_yoloepromptfreemodel_free: (a: number, b: number) => void;
    readonly __wbg_yoloevisualmodel_free: (a: number, b: number) => void;
    readonly classNames: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly classifymodel_load: (a: number, b: number, c: number) => [number, number, number];
    readonly classifymodel_predict_rgb: (a: number, b: number, c: number, d: number, e: number) => [number, number, number];
    readonly classifymodel_predict_rgba: (a: number, b: number, c: number, d: number, e: number) => [number, number, number];
    readonly config_deviceIndex: (a: number) => number;
    readonly config_deviceKind: (a: number) => [number, number];
    readonly config_new: (a: number, b: number) => [number, number, number];
    readonly config_taskKind: (a: number) => [number, number];
    readonly config_withCpuDevice: (a: number) => number;
    readonly config_withCudaDevice: (a: number, b: number) => number;
    readonly config_withInputSize: (a: number, b: number) => number;
    readonly config_withKeypointsCount: (a: number, b: number) => number;
    readonly config_withLabelsCount: (a: number, b: number) => number;
    readonly config_withMetalDevice: (a: number, b: number) => number;
    readonly config_withScale: (a: number, b: number) => number;
    readonly config_withTask: (a: number, b: number, c: number) => [number, number, number];
    readonly detectmodel_load: (a: number, b: number, c: number) => [number, number, number];
    readonly detectmodel_predict_rgb: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly detectmodel_predict_rgba: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly detectmodel_predict_sahi_rgb: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly detectmodel_predict_sahi_rgba: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly filteroption_defaultConfig: () => number;
    readonly filteroption_new: (a: number) => number;
    readonly filteroption_withClasses: (a: number, b: number, c: number) => number;
    readonly maskoption_defaultConfig: () => number;
    readonly maskoption_new: (a: number) => number;
    readonly obbmodel_load: (a: number, b: number, c: number) => [number, number, number];
    readonly obbmodel_predict_rgb: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly obbmodel_predict_rgba: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly posemodel_load: (a: number, b: number, c: number) => [number, number, number];
    readonly posemodel_predict_rgb: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly posemodel_predict_rgba: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly sahioptions_defaultConfig: () => number;
    readonly sahioptions_new: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => number;
    readonly segmentmodel_load: (a: number, b: number, c: number) => [number, number, number];
    readonly segmentmodel_predict_rgb: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly segmentmodel_predict_rgba: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly semanticmodel_load: (a: number, b: number, c: number) => [number, number, number];
    readonly semanticmodel_predict_rgb: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly semanticmodel_predict_rgba: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly wasmclassification_classId: (a: number) => number;
    readonly wasmclassification_confidence: (a: number) => number;
    readonly wasmclassifications_get: (a: number, b: number) => [number, number, number];
    readonly wasmclassifications_isEmpty: (a: number) => number;
    readonly wasmclassifications_len: (a: number) => number;
    readonly wasmclassifications_toFlatArray: (a: number) => [number, number];
    readonly wasmdetection_classId: (a: number) => number;
    readonly wasmdetection_confidence: (a: number) => number;
    readonly wasmdetection_height: (a: number) => number;
    readonly wasmdetection_width: (a: number) => number;
    readonly wasmdetection_x: (a: number) => number;
    readonly wasmdetections_get: (a: number, b: number) => [number, number, number];
    readonly wasmdetections_isEmpty: (a: number) => number;
    readonly wasmdetections_len: (a: number) => number;
    readonly wasmdetections_toFlatArray: (a: number) => [number, number];
    readonly wasmobb_classId: (a: number) => number;
    readonly wasmobb_confidence: (a: number) => number;
    readonly wasmobb_height: (a: number) => number;
    readonly wasmobb_width: (a: number) => number;
    readonly wasmobbs_get: (a: number, b: number) => [number, number, number];
    readonly wasmobbs_isEmpty: (a: number) => number;
    readonly wasmobbs_len: (a: number) => number;
    readonly wasmobbs_toFlatArray: (a: number) => [number, number];
    readonly wasmpose_classId: (a: number) => number;
    readonly wasmpose_confidence: (a: number) => number;
    readonly wasmpose_height: (a: number) => number;
    readonly wasmpose_keypointsCount: (a: number) => number;
    readonly wasmpose_toKeypointsArray: (a: number) => [number, number];
    readonly wasmpose_width: (a: number) => number;
    readonly wasmposes_get: (a: number, b: number) => [number, number, number];
    readonly wasmposes_isEmpty: (a: number) => number;
    readonly wasmposes_len: (a: number) => number;
    readonly wasmsegment_classId: (a: number) => number;
    readonly wasmsegment_confidence: (a: number) => number;
    readonly wasmsegment_height: (a: number) => number;
    readonly wasmsegment_maskHeight: (a: number) => number;
    readonly wasmsegment_maskWidth: (a: number) => number;
    readonly wasmsegment_toMaskArray: (a: number) => [number, number];
    readonly wasmsegments_get: (a: number, b: number) => [number, number, number];
    readonly wasmsegments_isEmpty: (a: number) => number;
    readonly wasmsegments_len: (a: number) => number;
    readonly wasmsemanticmap_classCount: (a: number) => number;
    readonly wasmsemanticmap_class_at: (a: number, b: number, c: number) => number;
    readonly wasmsemanticmap_height: (a: number) => number;
    readonly wasmsemanticmap_toClassArray: (a: number) => [number, number];
    readonly wasmsemanticmap_width: (a: number) => number;
    readonly yoloepromptfreemodel_load: (a: number, b: number, c: number) => [number, number, number];
    readonly yoloepromptfreemodel_predict_prompt_free_rgb: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly yoloepromptfreemodel_predict_prompt_free_rgba: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly yoloepromptfreemodel_vocabName: (a: number) => [number, number];
    readonly yoloepromptfreemodel_vocabSize: () => number;
    readonly yoloevisualmodel_encode_ref_image_boxes_rgb: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly yoloevisualmodel_encode_ref_image_boxes_rgba: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly yoloevisualmodel_encode_ref_image_masks_rgb: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number) => [number, number, number];
    readonly yoloevisualmodel_encode_ref_image_masks_rgba: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number) => [number, number, number];
    readonly yoloevisualmodel_load: (a: number, b: number, c: number) => [number, number, number];
    readonly yoloevisualmodel_predict_cross_image_rgb: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly yoloevisualmodel_predict_cross_image_rgba: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number];
    readonly yoloevisualmodel_predict_visual_boxes_rgb: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => [number, number, number];
    readonly yoloevisualmodel_predict_visual_boxes_rgba: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => [number, number, number];
    readonly yoloevisualmodel_predict_visual_masks_rgb: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number) => [number, number, number];
    readonly yoloevisualmodel_predict_visual_masks_rgba: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number) => [number, number, number];
    readonly start: () => void;
    readonly __wbg_get_sahioptions_overlap_height_ratio: (a: number) => number;
    readonly wasmsegment_width: (a: number) => number;
    readonly __wbg_set_sahioptions_overlap_height_ratio: (a: number, b: number) => void;
    readonly wasmdetection_y: (a: number) => number;
    readonly wasmobb_angle: (a: number) => number;
    readonly wasmobb_centerX: (a: number) => number;
    readonly wasmobb_centerY: (a: number) => number;
    readonly wasmpose_x: (a: number) => number;
    readonly wasmpose_y: (a: number) => number;
    readonly wasmsegment_x: (a: number) => number;
    readonly wasmsegment_y: (a: number) => number;
    readonly __wbg_detection_free: (a: number, b: number) => void;
    readonly __wbg_sahioptions_free: (a: number, b: number) => void;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __externref_drop_slice: (a: number, b: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
