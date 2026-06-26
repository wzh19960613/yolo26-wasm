import { defineConfig } from "vite";

// Fully static build: all weights (.pt) and sample images ship under
// /public/weights and /public/images. No dev-server proxy or external CDN is
// needed — the production `dist/` deploys to any static host (GitHub Pages,
// Cloudflare, nginx, etc.) without extra infrastructure.

export default defineConfig({
  // Relative base so the static `dist/` runs under any sub-path (GitHub
  // project Pages, custom domain, or file://-like local hosting) without
  // rewriting asset paths. Vite prefixes `index.html` asset refs and the
  // worker/wasm `new URL(..., import.meta.url)` resolutions with this base.
  base: "./",
  server: { port: 5173, open: false },
  build: { target: "esnext", outDir: "dist" },
  // Inference runs in a module Web Worker that shares source (i18n, loader)
  // with the main bundle → it needs code-splitting, which requires the "es"
  // worker format (the default "iife" can't split).
  worker: { format: "es" },
});
