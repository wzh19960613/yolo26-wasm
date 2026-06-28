# yolo26-wasm

[English](README.md) | [中文](README_CN.md) | [🌐 Live demo](https://wzh19960613.github.io/yolo26-wasm/)

`yolo26-wasm` is a single-page, fully-static WASM/Web test bench for YOLO26
inference. The Rust/WASM inference core, wasm-bindgen exports and model logic
come from the upstream [`yolo26-rs`](https://github.com/wzh19960613/yolo26-rs)
crate, which is built on [Candle](https://github.com/huggingface/candle);
**this repository** owns only the Vite + TypeScript front-end, the
bundled sample images, the bundled N-scale weights and the committed wasm-pack
output under `src/wasm/`.

The test bench covers six standard tasks (detect / segment / semantic /
classify / pose / obb) plus two YOLOE tasks (yoloe-visual / yoloe-pf). The
`yoloe-text` task is **not** included: it depends on the MobileCLIP-v2 text
encoder, whose 200+ MB weights are too large for a static front-end (see
[`yolo26-rs`](https://github.com/wzh19960613/yolo26-rs) for details). YOLOE-visual
supports both intra-image (annotate + detect on the same picture) and
cross-image (annotate a reference picture, then detect on the target) modes,
with box and mask annotation. The UI is bilingual (Chinese / English).

## Architecture

**Pure static.** The N-scale weights (eight `.pt` files — six standard tasks +
two YOLOE) and sample images ship under `/public/`; the wasm glue + binary are
committed under `src/wasm/`. `vite build` produces a `dist/` that deploys to
any static host (GitHub Pages, Cloudflare, nginx, …) with no backend, proxy or
external CDN.

## Run it

```sh
npm install
npm run dev          # dev server  → http://localhost:5173
npm run build        # production build → dist/
npm run preview      # preview the production build
npm run typecheck    # tsc --noEmit
```

On load the page initializes wasm, auto-loads the detect · N weights and the
first sample image, then is ready for **Run inference**.

## Tasks

| Task | Description |
|---|---|
| detect | Object detection (with optional SAHI slicing) |
| segment | Instance segmentation (bbox + mask) |
| semantic | Semantic segmentation (dense class map) |
| classify | Image classification (top-N overlay) |
| pose | Pose estimation (bbox + COCO 17-keypoint skeleton) |
| obb | Oriented bounding-box detection |
| yoloe-visual | YOLOE visual prompts (intra/cross-image, box/mask) |
| yoloe-pf | YOLOE prompt-free (built-in 4585-entry vocabulary) |

### YOLOE-visual annotation

- **Box mode**: drag to draw a rectangle.
- **Mask mode**: click to add vertices; click the start vertex (highlighted) or
  press Enter to close the polygon.
- **Intra-image** (default): annotate and detect on the same image.
- **Cross-image** (toggle "cross-image"): load a reference image, annotate it,
  then Run detects the same object class on the target image.

### Class names

Resolved automatically — the `.pt`-embedded names are preferred, so a
custom-dataset checkpoint surfaces its real classes (e.g. `screw`/`nut`). The
built-in dataset vocabulary (COCO/DOTA/CITYSCAPES/IMAGENET/LRPC_VOCAB) is the
fallback when no names are embedded. The one exception is ImageNet classify
checkpoints, whose `.pt` names are WordNet IDs (`n03769881`): those are detected
and replaced with the built-in ImageNet vocabulary to show readable names
(e.g. `minibus`). yoloe-pf always uses its fixed `LRPC_VOCAB`.

## Language

The picker in the top-right corner persists its choice to `localStorage`. All
UI text, log lines, summaries and option labels go through `i18n`.

## Refreshing the wasm artifacts

The committed `src/wasm/yolo26.{js,_bg.wasm}` are the wasm-pack web output from
the upstream crate. To update them, rebuild in `yolo26-rs` and drop the
artifacts into `src/wasm/`. After any signature change, also update
`wasm-types.d.ts` (the mirror of the `#[wasm_bindgen]` exports) and
`src/wasm/yolo26.d.ts`, then run `npm run typecheck`.

## Notes

- The wasm32 build does not include `train` or `yoloe-text`. The `yoloe-text`
  task is omitted because it requires the MobileCLIP-v2 text encoder (200+ MB),
  too heavy for a static front-end — see `yolo26-rs` for the full reasoning.
- The bundled N-scale weights are the official Ultralytics YOLO26 checkpoints,
  used as-is (no re-export).
- Only N-scale weights are bundled; other sizes load via "from URL" (requires a
  CORS-friendly source).
