// Worker-side inference compute. Each function mirrors a task's `run` body
// from the (pre-worker) `tasks.ts`, but instead of drawing onto a canvas it
// runs the wasm `predict_*` call, serializes the returned collection into a
// plain `Result`, and returns `{ summary, logLines, result }`. No DOM/canvas/UI
// references — this runs in the worker thread.
//
// Option-construction helpers (buildConfig/newFilter/newMask) live here because
// they build wasm objects and are worker-only.

import { tf } from "../i18n";
import type {
  Detections,
  Obbs,
  Classifications,
  Segments,
  Poses,
  SemanticMap,
  WasmModule,
} from "../../wasm-types";
import type { Result, SegmentItem, PoseItem } from "./result";

/** Inputs assembled from a RunRequest + the already-loaded wasm module. */
export interface WorkerCtx {
  mod: WasmModule;
  weightsBytes: Uint8Array;
  pixels: Uint8Array;
  width: number;
  height: number;
  options: Record<string, number | string | boolean>;
  logLines: string[];
}

const log = (ctx: WorkerCtx, line: string) => ctx.logLines.push(line);

function buildConfig(ctx: WorkerCtx, task: string) {
  return new ctx.mod.Config(task as never);
}

function newFilter(ctx: WorkerCtx) {
  const thr = typeof ctx.options.confidence === "number" ? ctx.options.confidence : 0.25;
  return new ctx.mod.FilterOption(thr);
}

function newMask(ctx: WorkerCtx) {
  return new ctx.mod.MaskOption(ctx.options.highRes === true);
}

// ---- serializers: wasm collection → plain Result ----

function detectResult(dets: Detections): Result {
  return { kind: "detect", flat: dets.toFlatArray() };
}

function obbResult(obbs: Obbs): Result {
  return { kind: "obb", flat: obbs.toFlatArray() };
}

function classifyResult(scores: Classifications): Result {
  return { kind: "classify", flat: scores.toFlatArray() };
}

function segmentResult(segs: Segments): Result {
  const items: SegmentItem[] = [];
  for (let i = 0; i < segs.len(); i++) {
    const s = segs.get(i);
    items.push({
      x: s.x, y: s.y, width: s.width, height: s.height,
      confidence: s.confidence, classId: s.classId,
      maskWidth: s.maskWidth, maskHeight: s.maskHeight,
      mask: s.toMaskArray(),
    });
  }
  return { kind: "segment", items };
}

function poseResult(poses: Poses): Result {
  const items: PoseItem[] = [];
  for (let i = 0; i < poses.len(); i++) {
    const p = poses.get(i);
    items.push({
      x: p.x, y: p.y, width: p.width, height: p.height,
      confidence: p.confidence, classId: p.classId,
      keypointsCount: p.keypointsCount,
      keypoints: p.toKeypointsArray(),
    });
  }
  return { kind: "pose", items };
}

function semanticResult(map: SemanticMap): Result {
  return { kind: "semantic", width: map.width, height: map.height, classes: map.toClassArray() };
}

// ---- per-task compute ----

function runDetect(ctx: WorkerCtx): Result {
  if (!ctx.mod.DetectModel) throw new Error("DetectModel not exported");
  const cfg = buildConfig(ctx, "detect");
  const model = new ctx.mod.DetectModel(ctx.weightsBytes, cfg);
  if (ctx.options.sahi === true) {
    return detectResult(
      model.predict_sahi_rgba(
        ctx.pixels, ctx.width, ctx.height,
        newFilter(ctx),
        new ctx.mod.SahiOptions!(
          Number(ctx.options.sliceW ?? 320),
          Number(ctx.options.sliceH ?? 320),
          Number(ctx.options.overlapW ?? 0.2),
          Number(ctx.options.overlapH ?? 0.2),
          ctx.options.fullImg !== false,
          "Nms", "Iou",
          Number(ctx.options.matchThr ?? 0.45),
          ctx.options.classAgnostic === true,
        ),
      ),
    );
  }
  return detectResult(model.predict_rgba(ctx.pixels, ctx.width, ctx.height, newFilter(ctx)));
}

function runObb(ctx: WorkerCtx): Result {
  if (!ctx.mod.ObbModel) throw new Error("ObbModel not exported");
  const cfg = buildConfig(ctx, "obb");
  const model = new ctx.mod.ObbModel(ctx.weightsBytes, cfg);
  return obbResult(model.predict_rgba(ctx.pixels, ctx.width, ctx.height, newFilter(ctx)));
}

function runSegment(ctx: WorkerCtx): Result {
  if (!ctx.mod.SegmentModel) throw new Error("SegmentModel not exported");
  const cfg = buildConfig(ctx, "segment");
  const model = new ctx.mod.SegmentModel(ctx.weightsBytes, cfg);
  return segmentResult(
    model.predict_rgba(ctx.pixels, ctx.width, ctx.height, newFilter(ctx), newMask(ctx)),
  );
}

function runSemantic(ctx: WorkerCtx): Result {
  if (!ctx.mod.SemanticModel) throw new Error("SemanticModel not exported");
  const cfg = buildConfig(ctx, "semantic");
  const model = new ctx.mod.SemanticModel(ctx.weightsBytes, cfg);
  return semanticResult(model.predict_rgba(ctx.pixels, ctx.width, ctx.height, newMask(ctx)));
}

function runClassify(ctx: WorkerCtx): Result {
  if (!ctx.mod.ClassifyModel) throw new Error("ClassifyModel not exported");
  const cfg = buildConfig(ctx, "classify");
  const model = new ctx.mod.ClassifyModel(ctx.weightsBytes, cfg);
  return classifyResult(model.predict_rgba(ctx.pixels, ctx.width, ctx.height));
}

function runPose(ctx: WorkerCtx): Result {
  if (!ctx.mod.PoseModel) throw new Error("PoseModel not exported");
  const cfg = buildConfig(ctx, "pose");
  const model = new ctx.mod.PoseModel(ctx.weightsBytes, cfg);
  return poseResult(model.predict_rgba(ctx.pixels, ctx.width, ctx.height, newFilter(ctx)));
}

/** Count helpers mirroring the old main-thread summary counts. */
function flatCount(flat: Float32Array, stride: number): number {
  return flat.length / stride;
}

function instanceCount(result: Result): number {
  switch (result.kind) {
    case "detect": return flatCount(result.flat, 6);
    case "obb": return flatCount(result.flat, 7);
    case "classify": return flatCount(result.flat, 2);
    case "segment":
    case "pose":
      return result.items.length;
    case "semantic":
      return new Set(result.classes).size;
  }
}

/** YOLOE-visual: needs prompt + (cross-image) reference data from the request. */
export interface YoloeCtx {
  ctx: WorkerCtx;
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

function runYoloeVisual(y: YoloeCtx): { result: Result; prompts: number; instances: number } {
  const ctx = y.ctx;
  if (!ctx.mod.YoloeVisualModel) throw new Error("YoloeVisualModel not exported");
  const cfg = buildConfig(ctx, "yoloe-visual");
  const model = new ctx.mod.YoloeVisualModel(ctx.weightsBytes, cfg);
  const filter = newFilter(ctx);
  const maskOpt = newMask(ctx);

  // Cross-image path: encode prompts on a reference image, then predict on the
  // target image.
  const hasRef = y.refPixels && y.refPromptCount > 0;
  if (hasRef && y.refPixels) {
    const refNBoxes = y.refPromptBoxes.length / 4;
    const refNMasks = y.refPromptMask
      ? y.refPromptMask.length / (y.refWidth * y.refHeight)
      : 0;
    if (refNBoxes > 0) {
      log(ctx, tf("log.cross_encode_boxes", { n: refNBoxes }));
      model.encode_ref_image_boxes_rgba(y.refPixels, y.refWidth, y.refHeight, y.refPromptBoxes);
    } else if (refNMasks > 0 && y.refPromptMask) {
      log(ctx, tf("log.cross_encode_masks", { n: refNMasks }));
      model.encode_ref_image_masks_rgba(
        y.refPixels, y.refWidth, y.refHeight,
        y.refPromptMask, y.refWidth, y.refHeight, refNMasks,
      );
    } else {
      throw new Error("draw at least one box or polygon on the reference image");
    }
    log(ctx, tf("log.cross_predict", {}));
    const segs = model.predict_cross_image_rgba(ctx.pixels, ctx.width, ctx.height, filter, maskOpt);
    return { result: segmentResult(segs), prompts: y.refPromptCount, instances: segs.len() };
  }

  // Intra-image path: prompt and predict on the same image.
  const nBoxes = y.promptBoxes.length / 4;
  const nMasks = y.promptMask ? y.promptMask.length / (ctx.width * ctx.height) : 0;
  let segs: Segments | null = null;
  if (nBoxes > 0) {
    log(ctx, tf("log.visual_boxes", { n: nBoxes }));
    segs = model.predict_visual_boxes_rgba(
      ctx.pixels, ctx.width, ctx.height,
      y.promptBoxes, filter, maskOpt,
    );
  }
  if (nMasks > 0 && y.promptMask) {
    log(ctx, tf("log.visual_mask", { n: nMasks }));
    segs = model.predict_visual_masks_rgba(
      ctx.pixels, ctx.width, ctx.height,
      y.promptMask, ctx.width, ctx.height,
      nMasks, filter, maskOpt,
    );
  }
  if (!segs) throw new Error("draw at least one box or polygon prompt on the image");
  return { result: segmentResult(segs), prompts: nBoxes + nMasks, instances: segs.len() };
}

function runYoloePf(ctx: WorkerCtx): { result: Result; classesSeen: string[] } {
  if (!ctx.mod.YoloePromptFreeModel) throw new Error("YoloePromptFreeModel not exported");
  const cfg = buildConfig(ctx, "yoloe-pf");
  const model = new ctx.mod.YoloePromptFreeModel(ctx.weightsBytes, cfg);
  const PfModel = ctx.mod.YoloePromptFreeModel;
  const segs = model.predict_prompt_free_rgba(
    ctx.pixels, ctx.width, ctx.height, newFilter(ctx), newMask(ctx),
  );
  const result = segmentResult(segs);
  // Collect the distinct class names present (limited).
  const seen = new Set<string>();
  const limit = Number(ctx.options.maxShow ?? 10);
  for (let i = 0; i < Math.min(segs.len(), limit); i++) {
    const name = PfModel.vocabName(segs.get(i).classId);
    if (name) seen.add(name);
  }
  return { result, classesSeen: [...seen] };
}

export interface RunOutcome {
  summary: string;
  result: Result;
}

/** Dispatches a task to its compute function and builds the localized summary. */
export function runTask(
  task: string,
  ctx: WorkerCtx,
  y: YoloeCtx,
): RunOutcome {
  let result: Result;
  switch (task) {
    case "detect": {
      result = runDetect(ctx);
      return { result, summary: tf("summary.detect", { n: instanceCount(result) }) };
    }
    case "obb": {
      result = runObb(ctx);
      return { result, summary: tf("summary.obb", { n: instanceCount(result) }) };
    }
    case "segment": {
      result = runSegment(ctx);
      return { result, summary: tf("summary.segment", { n: instanceCount(result) }) };
    }
    case "semantic": {
      result = runSemantic(ctx);
      return { result, summary: tf("summary.semantic", { n: instanceCount(result) }) };
    }
    case "classify": {
      result = runClassify(ctx);
      return { result, summary: tf("summary.classify", { n: instanceCount(result) }) };
    }
    case "pose": {
      result = runPose(ctx);
      return { result, summary: tf("summary.pose", { n: instanceCount(result) }) };
    }
    case "yoloe-visual": {
      const { result: r, prompts, instances } = runYoloeVisual(y);
      return { result: r, summary: tf("summary.yoloe_visual", { p: prompts, n: instances }) };
    }
    case "yoloe-pf": {
      const { result: r, classesSeen } = runYoloePf(ctx);
      if (classesSeen.length > 0) log(ctx, tf("log.classes", { names: classesSeen.join(", ") }));
      return { result: r, summary: tf("summary.yoloe_pf", { n: instanceCount(r) }) };
    }
    default:
      throw new Error(`no worker runner for task ${task}`);
  }
}
