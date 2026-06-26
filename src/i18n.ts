// Bilingual (ZH/EN) UI dictionary. Keys are dotted paths; `t()` falls back to
// the key itself when missing (and warns in dev so typos surface early). The
// active language persists in localStorage and also sets <html lang>.

export type Lang = "zh" | "en";

const STORAGE_KEY = "yolo26-testbed-lang";

const DICT: Record<Lang, Record<string, string>> = {
  zh: {
    "app.title": "YOLO26 · WASM",
    "status.loading": "加载 wasm…",
    "status.ready": "就绪",
    "status.busy": "运行中…",
    "status.err": "失败",
    "model.section": "模型",
    "model.urlPlaceholder": "https://… (.pt 或 .safetensors)",
    "model.hint": "预设使用内置 N 尺寸 .pt 权重；URL/文件支持 .pt 或 .safetensors",
    "image.section": "图片",
    "image.urlPlaceholder": "https://…",
    "source.label": "来源",
    "source.preset": "预设",
    "source.url": "从 URL",
    "source.file": "从文件",
    "source.image": "图片",
    "source.load": "加载",
    "source.pickFile": "选择文件",
    "task.loadingWasm": "正在加载wasm…",
    "task.wasmLoadFailed": "wasm 加载失败",
    "run.button": "运行推理",
    "result.clear": "清除结果",
    "reason.wasm": "等待 wasm 加载",
    "reason.task": "选择任务",
    "reason.model": "加载模型",
    "reason.image": "加载图片",
    "reason.prompt": "画至少一个框或遮罩",
    "reason.join": "、",
    "prompt.section": "视觉提示",
    "prompt.hintMask": "点击加点 · 回到起始点/回车闭合 · Esc 取消 · Backspace 撤销",
    "prompt.hintBox": "拖拽画矩形框 · Backspace 撤销",
    "prompt.close": "闭合多边形",
    "prompt.clear": "清除所有",
    "prompt.undo": "撤销",
    "prompt.modalClose": "关闭",
    "prompt.mode": "模式",
    "prompt.modeMask": "遮罩",
    "prompt.modeBox": "矩形框",
    "prompt.crossImage": "跨图模式",
    "prompt.refHint": "选择参考图，在上面画提示，然后运行在目标图上检测",
    "prompt.loadRef": "选择参考图",
    "prompt.reloadRef": "重新选择参考图",
    "prompt.refLoaded": "参考图已加载（{w}×{h}），在上面画提示",
    "prompt.refNone": "未加载参考图",
    "prompt.targetLabel": "目标图",
    "prompt.refLabel": "参考图",
    "task.desc.detect": "目标检测（含 SAHI 切片选项）",
    "task.desc.segment": "实例分割（bbox + 遮罩）",
    "task.desc.semantic": "语义分割（dense class map）",
    "task.desc.classify": "图像分类（top-N scores）",
    "task.desc.pose": "人体姿态（bbox + keypoints）",
    "task.desc.obb": "旋转目标检测（建议用 boats.jpg 测试）",
    "task.desc.yoloe-visual": "YOLOE 视觉提示（多边形遮罩 / 矩形框 → 遮罩）",
    "task.desc.yoloe-pf": "YOLOE 无提示",
    "task.name.detect": "目标检测",
    "task.name.segment": "实例分割",
    "task.name.semantic": "语义分割",
    "task.name.classify": "图像分类",
    "task.name.pose": "人体姿态",
    "task.name.obb": "旋转目标检测",
    "task.name.yoloe-visual": "YOLOE 视觉提示",
    "task.name.yoloe-pf": "YOLOE 无提示",
    "log.loading_wasm": "正在加载wasm…",
    "log.loading_model": "正在加载模型: {source}…",
    "log.loading_image": "正在加载图片: {source}…",
    "log.wasm_loaded": "wasm 加载完成（导出 {n} 个任务）",
    "log.tasks": "任务: {tasks}",
    "log.class_names": "类名: 已解析 {n} 个",
    "log.class_names_unavailable": "(类名不可用: {err})",
    "log.model_loaded": "模型已加载: {source}（{mb} MB）",
    "log.model_source_file": "来自文件",
    "log.model_source_url": "来自 {url}",
    "log.model_load_failed": "加载模型失败: {err}",
    "log.image_loaded": "图片已加载: {url}（{w}x{h}）",
    "log.image_loaded_file": "图片已加载（本地文件）: {name}（{w}x{h}）",
    "log.image_load_failed": "加载图片失败: {err}",
    "log.error": "错误: {err}",
    "log.no_runner": "没有任务 {task} 的运行器",
    "log.visual_mask": "视觉遮罩: {n} 个多边形提示",
    "log.visual_boxes": "视觉框: {n} 个框提示",
    "log.cross_encode_boxes": "跨图: 在参考图上编码 {n} 个框提示",
    "log.cross_encode_masks": "跨图: 在参考图上编码 {n} 个遮罩提示",
    "log.cross_predict": "跨图: 在目标图上推理",
    "log.classes": "类别: {names}",
    "summary.detect": "{n} 个实例",
    "summary.obb": "{n} 个实例",
    "summary.segment": "{n} 个实例",
    "summary.semantic": "{n} 个类别",
    "summary.classify": "{n} 个类别",
    "summary.pose": "{n} 个人体",
    "summary.yoloe_visual": "{p} 个提示 · {n} 个实例",
    "summary.yoloe_pf": "{n} 个实例",
    "opt.confidence": "置信度阈值",
    "opt.sahi": "SAHI 切片",
    "opt.sliceW": "切片宽",
    "opt.sliceH": "切片高",
    "opt.overlapW": "横向重叠比",
    "opt.overlapH": "纵向重叠比",
    "opt.fullImg": "含整图",
    "opt.matchThr": "合并阈值",
    "opt.classAgnostic": "类别无关合并",
    "opt.highResMask": "高清遮罩",
    "opt.highRes": "高清",
    "opt.maxShow": "显示前 N",
    "classify.title": "分类结果",
    "classify.toggle": "收起/展开 · 拖动标题可移动",
    "semantic.title": "语义分割结果",
    "cors.hint": "远程 URL 需要服务器开启 CORS（发送 access-control-allow-origin），否则浏览器会拦截。",
    "cors.link": "了解 CORS",
    "about.button": "关于",
    "about.title": "关于 YOLO26 · WASM",
    "about.body": "一个纯静态的 WASM/Web 推理测试台，覆盖 YOLO26 的六个标准任务（检测 / 分割 / 语义分割 / 分类 / 姿态 / OBB）外加两个 YOLOE 任务（视觉提示 / 无提示）。本仓库仅包含前端（Vite + TypeScript）、内置样图与 N 尺度权重，推理核心来自下方的 yolo26-rs。",
    "about.section.project": "推理核心 / 工程",
    "about.section.weights": "权重（模型来源）",
    "about.section.images": "样图（图片来源）",
    "about.weights.body": "内置 N 尺度 .pt 权重位于 <code>/weights/</code>，即 Ultralytics 官方预训练的 YOLO26 权重，直接原样使用、未做重新导出；其它尺寸可通过「从 URL」加载（需 CORS）。",
    "about.text.body": "注：本测试台不包含 YOLOE 文本提示（yoloe-text）任务。该任务依赖 MobileCLIP-v2 文本编码器，权重体积达 200 多 MB，对纯静态前端而言过大，因此未纳入。详细说明见 yolo26-rs。",
    "about.images.body": "样图 bus.jpg / boats.jpg 内置于 <code>/images/</code>，源自 Ultralytics 官方 assets 仓库（见上方链接）。",
  },
  en: {
    "app.title": "YOLO26 · WASM",
    "status.loading": "loading wasm…",
    "status.ready": "ready",
    "status.busy": "running…",
    "status.err": "failed",
    "model.section": "Model",
    "model.urlPlaceholder": "https://… (.pt or .safetensors)",
    "model.hint": "preset uses the bundled N-scale .pt weights; URL/file accept .pt or .safetensors",
    "image.section": "Image",
    "image.urlPlaceholder": "https://…",
    "source.label": "source",
    "source.preset": "preset",
    "source.url": "from URL",
    "source.file": "from file",
    "source.image": "image",
    "source.load": "load",
    "source.pickFile": "choose file",
    "task.loadingWasm": "loading wasm…",
    "task.wasmLoadFailed": "wasm load failed",
    "run.button": "Run inference",
    "result.clear": "Clear result",
    "reason.wasm": "waiting for wasm",
    "reason.task": "select a task",
    "reason.model": "load a model",
    "reason.image": "load an image",
    "reason.prompt": "draw at least one box or mask",
    "reason.join": ", ",
    "prompt.section": "Visual prompts",
    "prompt.hintMask": "click to add · click start vertex / Enter to close · Esc to cancel · Backspace to undo",
    "prompt.hintBox": "drag to draw a rectangle · Backspace to undo",
    "prompt.close": "close polygon",
    "prompt.clear": "clear all",
    "prompt.undo": "undo",
    "prompt.modalClose": "Close",
    "prompt.mode": "mode",
    "prompt.modeMask": "Mask",
    "prompt.modeBox": "Rectangle",
    "prompt.crossImage": "cross-image",
    "prompt.refHint": "select a reference image, draw prompts on it, then run to detect on the target image",
    "prompt.loadRef": "Select reference image",
    "prompt.reloadRef": "Re-select reference image",
    "prompt.refLoaded": "reference image loaded ({w}×{h}), draw prompts on it",
    "prompt.refNone": "no reference image loaded",
    "prompt.targetLabel": "Target",
    "prompt.refLabel": "Reference",
    "task.desc.detect": "Object detection (with SAHI slicing)",
    "task.desc.segment": "Instance segmentation (bbox + mask)",
    "task.desc.semantic": "Semantic segmentation (dense class map)",
    "task.desc.classify": "Image classification (top-N scores)",
    "task.desc.pose": "Pose estimation (bbox + keypoints)",
    "task.desc.obb": "Oriented bbox detection (try boats.jpg)",
    "task.desc.yoloe-visual": "YOLOE visual prompts (polygon mask / box → mask)",
    "task.desc.yoloe-pf": "YOLOE prompt-free",
    "task.name.detect": "Detection",
    "task.name.segment": "Segmentation",
    "task.name.semantic": "Semantic",
    "task.name.classify": "Classification",
    "task.name.pose": "Pose",
    "task.name.obb": "OBB",
    "task.name.yoloe-visual": "YOLOE visual",
    "task.name.yoloe-pf": "YOLOE prompt-free",
    "log.loading_wasm": "loading wasm…",
    "log.loading_model": "loading model: {source}…",
    "log.loading_image": "loading image: {source}…",
    "log.wasm_loaded": "wasm loaded ({n} tasks exported)",
    "log.tasks": "tasks: {tasks}",
    "log.class_names": "class names: {n} resolved",
    "log.class_names_unavailable": "(class names unavailable: {err})",
    "log.model_loaded": "model loaded: {source} ({mb} MB)",
    "log.model_source_file": "from file",
    "log.model_source_url": "from {url}",
    "log.model_load_failed": "model load failed: {err}",
    "log.image_loaded": "image loaded: {url} ({w}x{h})",
    "log.image_loaded_file": "image loaded (file): {name} ({w}x{h})",
    "log.image_load_failed": "image load failed: {err}",
    "log.error": "error: {err}",
    "log.no_runner": "no runner for task {task}",
    "log.visual_mask": "visual mask: {n} polygon prompt(s)",
    "log.visual_boxes": "visual boxes: {n} box prompt(s)",
    "log.cross_encode_boxes": "cross-image: encoding {n} box prompt(s) on reference image",
    "log.cross_encode_masks": "cross-image: encoding {n} mask prompt(s) on reference image",
    "log.cross_predict": "cross-image: predicting on target image",
    "log.classes": "classes: {names}",
    "summary.detect": "{n} instances",
    "summary.obb": "{n} instances",
    "summary.segment": "{n} instances",
    "summary.semantic": "{n} classes",
    "summary.classify": "{n} classes",
    "summary.pose": "{n} bodies",
    "summary.yoloe_visual": "{p} prompts · {n} instances",
    "summary.yoloe_pf": "{n} instances",
    "opt.confidence": "Confidence",
    "opt.sahi": "SAHI slicing",
    "opt.sliceW": "Slice width",
    "opt.sliceH": "Slice height",
    "opt.overlapW": "Overlap W ratio",
    "opt.overlapH": "Overlap H ratio",
    "opt.fullImg": "Include full image",
    "opt.matchThr": "Match threshold",
    "opt.classAgnostic": "Class-agnostic merge",
    "opt.highResMask": "High-res mask",
    "opt.highRes": "High-res",
    "opt.maxShow": "Top-N show",
    "classify.title": "Classification",
    "classify.toggle": "Collapse/expand · drag the title to move",
    "semantic.title": "Semantic segmentation",
    "cors.hint": "Remote URLs require the server to enable CORS (send <a>access-control-allow-origin</a>), otherwise the browser blocks the request.",
    "cors.link": "Learn about CORS",
    "about.button": "About",
    "about.title": "About YOLO26 · WASM",
    "about.body": "A fully-static WASM/Web inference test bench covering YOLO26's six standard tasks (detection / segmentation / semantic segmentation / classification / pose / OBB) plus two YOLOE tasks (visual-prompt / prompt-free). This repo owns only the front-end (Vite + TypeScript), bundled sample images and N-scale weights; the inference core comes from yolo26-rs below.",
    "about.section.project": "Inference core / project",
    "about.section.weights": "Weights (model source)",
    "about.section.images": "Sample images (image source)",
    "about.weights.body": "Bundled N-scale .pt weights ship under <code>/weights/</code> — these are Ultralytics' official pretrained YOLO26 checkpoints, used as-is with no re-export. Other sizes load via \"from URL\" (CORS required).",
    "about.text.body": "Note: this test bench does not include the YOLOE text-prompt (yoloe-text) task. It depends on the MobileCLIP-v2 text encoder, whose weights are over 200 MB — too large for a fully-static front-end, so it is omitted. See yolo26-rs for details.",
    "about.images.body": "Sample images bus.jpg / boats.jpg ship under <code>/images/</code>, sourced from Ultralytics' official assets repository (see the link below).",
  },
};

let current: Lang = loadInitial();

function loadInitial(): Lang {
  // localStorage/navigator are unavailable in a Web Worker; the worker syncs
  // its language from the main thread via setLang() instead.
  const saved = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
  if (saved === "zh" || saved === "en") return saved;
  const navLang = typeof navigator !== "undefined" ? navigator.language : "en";
  return navLang.toLowerCase().startsWith("zh") ? "zh" : "en";
}

/** Current active language. */
export function currentLang(): Lang {
  return current;
}

/** Translates a dotted key, falling back to the key itself when missing. */
export function t(key: string): string {
  const entry = DICT[current][key];
  if (entry === undefined) {
    if (import.meta.env?.DEV) {
      console.warn(`[i18n] missing key "${key}" for lang "${current}"`);
    }
    return key;
  }
  return entry;
}

/**
 * Translates a key and substitutes `{name}` placeholders in the template with
 * the corresponding values from `vars`. Used for log lines and summaries that
 * carry dynamic data.
 */
export function tf(key: string, vars: Record<string, string | number>): string {
  let s = t(key);
  for (const [k, v] of Object.entries(vars)) {
    s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  }
  return s;
}

/** Switches the active language, persists it, and updates <html lang>. */
export function setLang(lang: Lang): void {
  current = lang;
  if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, lang);
  if (typeof document !== "undefined") document.documentElement.lang = lang;
}

/** Applies translations to all `[data-i18n]` / `[data-i18n-ph]` nodes. */
export function applyI18n(): void {
  document.title = t("app.title");
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n as string);
  });
  // Nodes flagged `data-i18n-html` may contain markup (e.g. <a>/<code>), so they
  // are set via innerHTML. Keys are developer-controlled, never user input.
  document.querySelectorAll<HTMLElement>("[data-i18n-html]").forEach((node) => {
    node.innerHTML = t(node.dataset.i18nHtml as string);
  });
  document.querySelectorAll<HTMLElement>("[data-i18n-ph]").forEach((node) => {
    (node as HTMLInputElement).placeholder = t(node.dataset.i18nPh as string);
  });
  document.querySelectorAll<HTMLElement>("[data-i18n-title]").forEach((node) => {
    node.title = t(node.dataset.i18nTitle as string);
  });
}
