// Fetch-with-progress helper: streams a URL into a `Uint8Array` while updating
// a `<progress>` + label element with received/total bytes.

const COMPRESSED_PROGRESS_SCALE = 0.85;

export function trackProgress(
  prog: HTMLProgressElement,
  label: HTMLSpanElement,
  received: number,
  total: number | null,
): void {
  const pct = total && total > 0 ? Math.round((received / total) * 100) : null;
  prog.value = pct ?? 0;
  if (pct === null) prog.removeAttribute("value");
  const recvMb = (received / 1048576).toFixed(1);
  const totMb = total ? (total / 1048576).toFixed(1) : "?";
  label.textContent = pct === null ? `${recvMb} MB` : `${recvMb} / ${totMb} MB (${pct}%)`;
}

function isCompressedResponse(res: Response): boolean {
  const encoding = res.headers.get("Content-Encoding")?.trim().toLowerCase();
  return !!encoding && encoding !== "identity";
}

function progressBytes(received: number, total: number, compressed: boolean): {
  received: number;
  total: number;
} {
  const displayReceived = compressed ? Math.round(received * COMPRESSED_PROGRESS_SCALE) : received;
  return {
    received: displayReceived,
    total: Math.max(total, displayReceived),
  };
}

export function hideProgress(prog: HTMLProgressElement, label: HTMLSpanElement): void {
  prog.value = 0;
  prog.removeAttribute("value");
  prog.style.display = "none";
  label.textContent = "";
}

export function showProgress(prog: HTMLProgressElement, label: HTMLSpanElement): void {
  prog.style.display = "inline-block";
  prog.value = 0;
  label.textContent = "0 MB";
}

export async function fetchWithProgress(
  url: string,
  prog: HTMLProgressElement,
  label: HTMLSpanElement,
): Promise<Uint8Array> {
  showProgress(prog, label);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  const total = Number(res.headers.get("Content-Length")) || null;
  const compressed = isCompressedResponse(res);

  if (!res.body || !total) {
    const buf = new Uint8Array(await res.arrayBuffer());
    trackProgress(prog, label, buf.byteLength, buf.byteLength);
    return buf;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    const progress = progressBytes(received, total, compressed);
    trackProgress(prog, label, progress.received, progress.total);
  }
  const out = new Uint8Array(received);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.byteLength;
  }
  trackProgress(prog, label, out.byteLength, out.byteLength);
  return out;
}
