# yolo26-wasm

[English](README.md) | [中文](README_CN.md) | [🌐 在线演示](https://wzh19960613.github.io/yolo26-wasm/)

`yolo26-wasm` 是一个单页、纯静态的 WASM/Web YOLO26 推理测试台。Rust/WASM 推理核心、
wasm-bindgen 导出与模型逻辑均来自上游
[`yolo26-rs`](https://github.com/wzh19960613/yolo26-rs) crate，该 crate 基于
[Candle](https://github.com/huggingface/candle) 构建；**本仓库**仅负责
Vite + TypeScript 前端、内置示例图片、内置 N-scale 权重以及 `src/wasm/` 下提交的
wasm-pack 产物。

测试台覆盖六项标准任务（detect / segment / semantic / classify / pose / obb）以及
两项 YOLOE 任务（yoloe-visual / yoloe-pf）。**不包含** `yoloe-text` 任务：它依赖
MobileCLIP-v2 文本编码器，其 200+ MB 的权重对纯静态前端而言过大（详见
[`yolo26-rs`](https://github.com/wzh19960613/yolo26-rs)）。YOLOE-visual 同时支持
同图模式（在同一张图上标注并检测）和跨图模式（在参考图上标注，再在目标图上检测），
支持框标注与掩码标注。界面为中英双语。

## 架构

**纯静态。** N-scale 权重（8 个 `.pt` 文件 —— 六项标准任务 + 两项 YOLOE）与示例图片
随 `/public/` 一并发布；wasm 胶水代码与二进制提交在 `src/wasm/` 下。`vite build` 生成
的 `dist/` 可直接部署到任意静态托管服务（GitHub Pages、Cloudflare、nginx……），无需
后端、代理或外部 CDN。

## 运行

```sh
npm install
npm run dev          # 开发服务器  → http://localhost:5173
npm run build        # 生产构建   → dist/
npm run preview      # 预览生产构建
npm run typecheck    # tsc --noEmit
```

页面加载时会初始化 wasm，自动加载 detect · N 权重与第一张示例图片，随后即可点击
**Run inference**（运行推理）。

## 任务

| 任务 | 描述 |
|---|---|
| detect | 目标检测（可选 SAHI 切片） |
| segment | 实例分割（bbox + 掩码） |
| semantic | 语义分割（稠密类别图） |
| classify | 图像分类（top-N 叠加显示） |
| pose | 姿态估计（bbox + COCO 17 关键点骨架） |
| obb | 旋转边界框检测 |
| yoloe-visual | YOLOE 视觉提示（同图/跨图、框/掩码） |
| yoloe-pf | YOLOE 免提示（内置 4585 词表） |

### YOLOE-visual 标注

- **框模式**：拖拽绘制矩形。
- **遮罩模式**：点击添加顶点；点击起点（高亮显示）或按 Enter 闭合多边形。
- **同图模式**（默认）：在同一张图上标注并检测。
- **跨图模式**（切换“cross-image”）：载入参考图并标注，随后 Run 会在目标图上检测同一
  类别目标。

### 类别名

自动解析——优先使用 `.pt` 内嵌的名称，使自定义数据集的检查点能显示其真实类名（如
`screw`/`nut`）。当 `.pt` 未内嵌名称时，回退到内置数据集词表
（COCO/DOTA/CITYSCAPES/IMAGENET/LRPC_VOCAB）。唯一的例外是 ImageNet classify 检查点：
其 `.pt` 内嵌的是 WordNet ID（`n03769881`），会检测出来并用内置 ImageNet 词表替换，
以展示可读名称（如 `minibus`）。yoloe-pf 始终使用固定的 `LRPC_VOCAB`。

## 语言

右上角的语言选择器会将选择持久化到 `localStorage`。所有界面文本、日志、摘要与选项标签
均通过 `i18n` 处理。

## 更新 wasm 产物

提交在 `src/wasm/yolo26.{js,_bg.wasm}` 中的内容是来自上游 crate 的 wasm-pack web 产物。
更新方式：在 `yolo26-rs` 中重新构建，并将产物放入 `src/wasm/`。签名如有变更，还需同步
更新 `wasm-types.d.ts`（`#[wasm_bindgen]` 导出的镜像）与 `src/wasm/yolo26.d.ts`，然后运行
`npm run typecheck`。

## 备注

- wasm32 构建不包含 `train` 或 `yoloe-text`。`yoloe-text` 任务被省略，因为它需要
  MobileCLIP-v2 文本编码器（200+ MB），对纯静态前端而言过重 —— 完整理由见 `yolo26-rs`。
- 内置的 N-scale 权重为官方 Ultralytics YOLO26 检查点，按原样使用（未重新导出）。
- 仅内置 N-scale 权重；其他规模可通过“from URL”加载（需要支持 CORS 的来源）。
