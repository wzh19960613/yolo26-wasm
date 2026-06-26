// Main-thread wrapper around the inference worker. Lazily creates one
// DedicatedWorkerGlobalScope (`worker/inference.ts`), correlates run requests
// to responses by id, and returns a typed promise per run.
//
// Request buffers (pixels/weights/prompts) are *copied* across the thread
// boundary (no transfer list) so the main thread keeps valid copies for the
// next run / canvas repaint. The copy cost is negligible versus inference.

import type { RunRequest, RunResponse } from "../worker/result";

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, (resp: RunResponse) => void>();

function ensureWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("../worker/inference.ts", import.meta.url), { type: "module" });
  worker.addEventListener("message", (e: MessageEvent<RunResponse>) => {
    const resp = e.data;
    if (!resp || resp.type !== "run") return;
    const resolve = pending.get(resp.id);
    if (!resolve) return;
    pending.delete(resp.id);
    resolve(resp);
  });
  worker.addEventListener("error", (e) => {
    // Reject every outstanding run — the worker is unusable.
    for (const [, resolve] of pending) resolve({ id: -1, type: "run", ok: false, error: e.message });
    pending.clear();
  });
  return worker;
}

/** Posts a run request; resolves when the worker replies. */
export function postRun(req: Omit<RunRequest, "id" | "type">): Promise<RunResponse> {
  const w = ensureWorker();
  const id = nextId++;
  const full: RunRequest = { ...req, id, type: "run" };
  return new Promise<RunResponse>((resolve) => {
    pending.set(id, resolve);
    // Structured-clone copy (no transfer): keeps main-thread buffers valid.
    w.postMessage(full);
  });
}
