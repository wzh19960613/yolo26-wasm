// Plain-data result shapes for cross-thread inference. The worker runs the wasm
// `predict_*` calls and serializes each wasm collection into one of these
// structs; the main thread then renders them. Everything here is
// structured-cloneable (TypedArrays transfer) so no JSON marshalling is needed.

/** One detection / obb box in the `flat` arrays (see field strides below). */
// detect flat stride = 6: [x, y, width, height, confidence, classId, ...]
// obb   flat stride = 7: [centerX, centerY, width, height, angle, confidence, classId, ...]
// classify flat stride = 2: [classId, confidence, ...] (descending confidence)

export type Result =
  | { kind: "detect"; flat: Float32Array }
  | { kind: "obb"; flat: Float32Array }
  | { kind: "classify"; flat: Float32Array }
  | { kind: "semantic"; width: number; height: number; classes: Uint32Array }
  | { kind: "segment"; items: SegmentItem[] }
  | { kind: "pose"; items: PoseItem[] };

export interface SegmentItem {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  classId: number;
  maskWidth: number;
  maskHeight: number;
  /** Row-major `[maskHeight * maskWidth]`, 255 inside / 0 outside. */
  mask: Uint8Array;
}

export interface PoseItem {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  classId: number;
  keypointsCount: number;
  /** Flat keypoint vector; stride = flat.length / keypointsCount (2 or 3). */
  keypoints: Float32Array;
}

/** Shared run request (main → worker). Buffers are transferred. */
export interface RunRequest {
  id: number;
  type: "run";
  task: string;
  lang: "zh" | "en";
  weightsBytes: Uint8Array;
  pixels: Uint8Array;
  width: number;
  height: number;
  options: Record<string, number | string | boolean>;
  classNames: string[] | null;
  promptBoxes: Float32Array;
  promptMask: Uint8Array | null;
  refPixels: Uint8Array | null;
  refWidth: number;
  refHeight: number;
  refPromptBoxes: Float32Array;
  refPromptMask: Uint8Array | null;
  refPromptCount: number;
  promptCount: number;
}

/** Shared run response (worker → main). */
export interface RunResponse {
  id: number;
  type: "run";
  ok: boolean;
  summary?: string;
  logLines?: string[];
  result?: Result;
  error?: string;
}
