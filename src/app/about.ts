// About dialog: a centered modal describing the project and linking to the
// upstream inference core, the bundled weights and the sample image sources.
// Built imperatively (no template string for the body — text comes from i18n)
// so translations re-apply on a language switch via re-render.

import { t } from "../i18n";

// Attribution links (constants — not user input, safe to hardcode).
// - Inference core: the Rust/wASM crate this front-end wraps.
// - Models: the bundled N-scale weights are the official Ultralytics YOLO26
//   pretrained checkpoints, used as-is (no re-export).
// - Sample images: bus.jpg / boats.jpg come from Ultralytics' assets releases.
const UPSTREAM_REPO = "https://github.com/wzh19960613/yolo26-rs";
const ULTRALYTICS_ASSETS = "https://github.com/ultralytics/assets/releases";

let modal: HTMLDivElement | null = null;

/** Opens the About dialog (idempotent — closes any existing instance first). */
export function showAbout(): void {
  closeAbout();
  modal = buildModal();
  document.body.appendChild(modal);
  document.addEventListener("keydown", onKey, { once: false });
  // Defer focus so the backdrop shows up under the card.
  requestAnimationFrame(() => modal?.querySelector<HTMLButtonElement>(".about__close")?.focus());
}

function closeAbout(): void {
  modal?.remove();
  modal = null;
}

function onKey(e: KeyboardEvent): void {
  if (e.key === "Escape" && modal) closeAbout();
}

function buildModal(): HTMLDivElement {
  const overlay = document.createElement("div");
  overlay.className = "modal";
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeAbout(); });

  const card = document.createElement("div");
  card.className = "modal__card about";

  // Title.
  const title = document.createElement("h2");
  title.className = "about__title";
  title.textContent = t("about.title");
  card.appendChild(title);

  // Intro paragraph.
  const body = document.createElement("p");
  body.className = "about__body";
  body.textContent = t("about.body");
  card.appendChild(body);

  // Project / inference core link.
  card.appendChild(section(t("about.section.project"), linkRow(UPSTREAM_REPO, "yolo26-rs")));

  // Models / weights: official Ultralytics YOLO26 pretrained checkpoints.
  card.appendChild(section(t("about.section.weights"), [
    text("about.weights.body"),
    linkRow(ULTRALYTICS_ASSETS, "github.com/ultralytics/assets"),
  ]));

  // Note on the missing yoloe-text task.
  card.appendChild(text("about.text.body"));

  // Sample images: bus.jpg / boats.jpg from Ultralytics assets (link shown above
  // in the "weights" section, since it is the same Ultralytics assets repository).
  card.appendChild(section(t("about.section.images"), [
    text("about.images.body"),
  ]));

  // Close button.
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "about__close";
  closeBtn.textContent = t("prompt.modalClose");
  closeBtn.addEventListener("click", closeAbout);
  card.appendChild(closeBtn);

  overlay.appendChild(card);
  return overlay;
}

/** A labeled block of content (one or more rows). */
function section(label: string, content: HTMLElement | HTMLElement[]): HTMLElement {
  const wrap = document.createElement("section");
  wrap.className = "about__section";
  const h = document.createElement("h3");
  h.className = "about__section-title";
  h.textContent = label;
  wrap.appendChild(h);
  for (const node of Array.isArray(content) ? content : [content]) wrap.appendChild(node);
  return wrap;
}

/** A plain text paragraph (i18n value; may contain <code> markup). */
function text(key: string): HTMLElement {
  const p = document.createElement("p");
  p.className = "about__text";
  // Keys may include inline <code>…</code>; values are developer-controlled.
  p.innerHTML = t(key);
  return p;
}

/** A link row: opens in a new tab, shows the bare host as the label. */
function linkRow(href: string, label: string): HTMLElement {
  const row = document.createElement("p");
  row.className = "about__link-row";
  const a = document.createElement("a");
  a.className = "about__link";
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = label;
  row.appendChild(a);
  return row;
}
