// 稲妻の演出を画面に描く。形は bolt.ts で作り、SVG にして、ページの上の透明な層（.zaps）に置く。
// 動きは Web Animations API で付け、終わったら消す。

import { boltBranches, boltPoints, depthFor, scrambleText, toPath, type Point } from "./bolt";

const ZAP_EVENT = "portfolio:zap";
const SVG_NS = "http://www.w3.org/2000/svg";
/** 稲妻が文字の上を走るときの緩急（文字の出方と同じにして、光の先と文字の端をそろえる） */
const TRAVEL_EASING = "cubic-bezier(0.3, 0, 0.7, 1)";

/** 稲妻が落ちたことを3Dに知らせる（立体が一瞬光って震える） */
export function onZap(listener: (strength: number) => void) {
  const handler = (e: Event) => listener((e as CustomEvent<number>).detail ?? 1);
  window.addEventListener(ZAP_EVENT, handler);
  return () => window.removeEventListener(ZAP_EVENT, handler);
}

const emitZap = (strength: number) => window.dispatchEvent(new CustomEvent(ZAP_EVENT, { detail: strength }));

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 稲妻を置く層。ページの左上を原点にするので、スクロールしても文字と一緒に動く */
function zapLayer(): HTMLElement {
  let layer = document.querySelector<HTMLElement>(".zaps");
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "zaps";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
  }
  return layer;
}

type Box = { left: number; top: number; width: number; height: number };

let filterCount = 0;

/**
 * 稲妻の SVG を作る。外側のにじみ（ぼかした太い線）、色の付いた光、白い芯の3重の線で描く。
 * 返す paths は、線ごとの [にじみ, 光, 芯]。
 */
function boltSvg(box: Box, lines: { d: string; width: number }[], className = "zap") {
  const id = `zap-blur-${++filterCount}`;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("width", String(box.width));
  svg.setAttribute("height", String(box.height));
  svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  svg.style.left = `${box.left}px`;
  svg.style.top = `${box.top}px`;
  svg.innerHTML =
    `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${box.width}" height="${box.height}">` +
    `<feGaussianBlur stdDeviation="${(lines[0]?.width ?? 2) * 2.4}"/></filter></defs>` +
    `<g class="zap__halo" filter="url(#${id})"></g><g class="zap__glow"></g><g class="zap__core"></g>`;
  const groups = [...svg.querySelectorAll("g")];
  const scale = [9, 3.4, 1];
  const paths = lines.map((line) =>
    groups.map((group, i) => {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", line.d);
      path.setAttribute("stroke-width", String(line.width * scale[i]));
      path.setAttribute("pathLength", "1");
      path.setAttribute("stroke-dasharray", "1 1");
      path.setAttribute("stroke-dashoffset", "1");
      group.append(path);
      return path;
    }),
  );
  zapLayer().append(svg);
  return { svg, paths };
}

type StrikeOptions = {
  /** 始めるまでの待ち時間（ms） */
  delay?: number;
  /** 稲妻が端から端まで走る時間（ms） */
  travel?: number;
  /** 線の太さ（芯の px） */
  thickness?: number;
  /** 枝の数 */
  branches?: number;
};

/**
 * box の中に、from から to へ走る稲妻を落とす。光が走り、2回ほど瞬いて（同じ道筋をもう一度落ちて）消える。
 */
function bolt(box: Box, from: Point, to: Point, spread: number, options: StrikeOptions = {}) {
  const { delay = 0, travel = 180, thickness = 2, branches = 2 } = options;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const main = boltPoints(from, to, spread, depthFor(length));
  // 本流に沿って、細いもう1本の筋を走らせる（電気がパチパチと分かれて見える）
  const ghost = () => toPath(boltPoints(from, to, spread * 0.55, depthFor(length)));
  const forks = boltBranches(main, branches);
  const { svg, paths } = boltSvg(box, [
    { d: toPath(main), width: thickness },
    { d: ghost(), width: thickness * 0.4 },
    ...forks.map((fork) => ({ d: toPath(fork.points), width: thickness * 0.55 })),
  ]);

  // 光が走る：本流は端から端へ、枝は本流の光が分かれ目に届いたときに伸びる
  paths.forEach((trio, i) => {
    const fork = forks[i - 2];
    const start = fork ? delay + travel * (fork.start / (main.length - 1)) : delay;
    const duration = fork ? travel * 0.55 : travel;
    for (const path of trio) {
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration,
        delay: start,
        easing: TRAVEL_EASING,
        fill: "forwards",
      });
    }
  });

  // 瞬く：明るさを数回上げ下げして消える
  svg.animate(
    [
      { opacity: 1 },
      { opacity: 1, offset: 0.12 },
      { opacity: 0.15, offset: 0.2 },
      { opacity: 1, offset: 0.28 },
      { opacity: 0.3, offset: 0.42 },
      { opacity: 0.95, offset: 0.5 },
      { opacity: 0 },
    ],
    { duration: 640, delay: delay + travel, fill: "forwards" },
  );

  // 2回目の稲妻：同じ始点と終点で、少し違う道筋を落ちる（枝はなし）
  const restrike = window.setTimeout(
    () => {
      const again = toPath(boltPoints(from, to, spread * 0.8, depthFor(length)));
      paths[0].forEach((path) => path.setAttribute("d", again));
      const thin = ghost();
      paths[1].forEach((path) => path.setAttribute("d", thin));
      paths.slice(2).forEach((trio) => trio.forEach((path) => path.setAttribute("opacity", "0")));
    },
    delay + travel + 150,
  );

  window.setTimeout(() => emitZap(Math.min(1.4, length / 900)), delay + travel * 0.6);
  window.setTimeout(
    () => {
      window.clearTimeout(restrike);
      svg.remove();
    },
    delay + travel + 720,
  );
}

/** 文字の色や光をアニメーションするための値 */
function glowShadow(power: number) {
  const a = (v: number) => (v * power).toFixed(3);
  return [
    `0 0 0.06em rgba(110, 128, 255, ${a(0.95)})`,
    `0 0 0.22em rgba(160, 120, 255, ${a(0.7)})`,
    `${(-0.035 * power).toFixed(4)}em 0 0 rgba(0, 196, 255, ${a(0.75)})`,
    `${(0.035 * power).toFixed(4)}em 0 0 rgba(255, 70, 200, ${a(0.65)})`,
  ].join(", ");
}

/**
 * 大きな文字に稲妻を走らせる。光が左から右へ走り、その後ろから文字が現れる。
 * 文字は一瞬白く光り（色のずれと揺れ付き）、何度か明滅してから元の色に落ち着く。
 */
export function strikeText(el: HTMLElement, options: StrikeOptions = {}) {
  const { delay = 0, travel = 200 } = options;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const padX = Math.min(80, rect.height * 0.3);
  const padY = rect.height * 0.55;
  const pageWidth = document.documentElement.clientWidth;
  const left = Math.max(0, rect.left - padX);
  const right = Math.min(pageWidth, rect.right + padX);
  const box = {
    left: left + window.scrollX,
    top: rect.top + window.scrollY - padY,
    width: right - left,
    height: rect.height + padY * 2,
  };
  const y = () => padY + rect.height * (0.25 + Math.random() * 0.5);
  bolt(box, [0, y()], [box.width, y()], rect.height * 0.5, {
    ...options,
    delay,
    travel,
    thickness: Math.max(2, Math.min(4.2, rect.height / 42)),
    branches: rect.width > 600 ? 3 : 2,
  });

  // 文字は、光の先を追うように左から現れる
  el.animate([{ clipPath: "inset(-40% 100% -40% -10%)" }, { clipPath: "inset(-40% -10% -40% -10%)" }], {
    duration: travel,
    delay,
    easing: TRAVEL_EASING,
    fill: "backwards",
  });
  const ink = getComputedStyle(el).color;
  const hot = glowShadow(1);
  const warm = glowShadow(0.45);
  el.animate(
    [
      { offset: 0, color: "#fff", textShadow: hot, transform: "translateX(0em) skewX(0deg)" },
      { offset: 0.1, color: "#fff", textShadow: hot, transform: "translateX(-0.012em) skewX(-6deg)" },
      { offset: 0.17, color: "#fff", textShadow: hot, transform: "translateX(0.014em) skewX(4deg)" },
      { offset: 0.24, color: ink, textShadow: warm, transform: "translateX(0em) skewX(0deg)" },
      { offset: 0.3, color: "#fff", textShadow: hot },
      { offset: 0.37, color: ink, textShadow: warm },
      { offset: 0.45, color: "#fff", textShadow: hot },
      { offset: 0.62, color: ink, textShadow: warm },
      { offset: 1, color: ink, textShadow: glowShadow(0), transform: "translateX(0em) skewX(0deg)" },
    ],
    { duration: 1150, delay, easing: "linear", fill: "backwards" },
  );
}

/**
 * 文章のかたまりに電気を通す。縦の小さな稲妻が左から右へ走り、その後ろから中身が現れる（少し明滅する）。
 */
export function charge(el: HTMLElement, { delay = 0, duration = 680 }: { delay?: number; duration?: number } = {}) {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  const pad = 16;
  const sparkWidth = 44;
  const box = {
    left: rect.left + window.scrollX - sparkWidth / 2,
    top: rect.top + window.scrollY - pad,
    width: sparkWidth,
    height: rect.height + pad * 2,
  };
  const spread = Math.min(16, 4 + rect.height * 0.03);
  const variants = Array.from({ length: 4 }, () =>
    toPath(
      boltPoints(
        [sparkWidth / 2, 0],
        [sparkWidth / 2 + (Math.random() * 2 - 1) * 6, box.height],
        spread,
        depthFor(box.height, 12),
      ),
    ),
  );
  const { svg, paths } = boltSvg(box, [{ d: variants[0], width: 1.4 }], "zap zap--spark");
  paths[0].forEach((path) => path.setAttribute("stroke-dashoffset", "0"));

  // 走りながら形を変えて、パチパチと光って見せる
  let n = 0;
  const crackle = window.setInterval(() => {
    n = (n + 1) % variants.length;
    paths[0].forEach((path) => path.setAttribute("d", variants[n]));
  }, 50);

  svg.animate([{ transform: "translateX(0px)" }, { transform: `translateX(${rect.width}px)` }], {
    duration,
    delay,
    easing: TRAVEL_EASING,
    fill: "both",
  });
  svg.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], {
    duration,
    delay,
    fill: "both",
  });
  el.animate(
    [
      { opacity: 0, transform: "translateY(14px)", clipPath: "inset(-80px 100% -80px 0px)" },
      { opacity: 1, offset: 0.12 },
      { opacity: 0.35, offset: 0.2 },
      { opacity: 1, offset: 0.3 },
      { opacity: 1, transform: "translateY(0px)", clipPath: "inset(-80px -80px -80px -80px)" },
    ],
    { duration, delay, easing: TRAVEL_EASING, fill: "backwards" },
  );

  window.setTimeout(
    () => {
      window.clearInterval(crackle);
      svg.remove();
    },
    delay + duration + 60,
  );
}

/** 小さな文字を、ネオン管が点くように明滅させて出す */
export function flicker(el: HTMLElement, { delay = 0 }: { delay?: number } = {}) {
  el.animate(
    [
      { opacity: 0 },
      { opacity: 0, offset: 0.1 },
      { opacity: 0.9, offset: 0.14 },
      { opacity: 0.1, offset: 0.22 },
      { opacity: 1, offset: 0.3 },
      { opacity: 0.25, offset: 0.4 },
      { opacity: 1, offset: 0.5 },
      { opacity: 1 },
    ],
    { duration: 760, delay, easing: "linear", fill: "backwards" },
  );
}

/** 英数字を記号に崩してから、左から順に元へ戻す（中に別の要素があるときは何もしない） */
export function scramble(el: HTMLElement, { delay = 0, duration = 700 }: { delay?: number; duration?: number } = {}) {
  if (el.childElementCount > 0 || el.dataset.scrambling) return;
  const text = el.textContent ?? "";
  el.dataset.scrambling = "true";
  let start = 0;
  let last = 0;
  const step = (now: number) => {
    if (!start) start = now + delay;
    const t = (now - start) / duration;
    if (t >= 1) {
      el.textContent = text;
      delete el.dataset.scrambling;
      return;
    }
    // 1秒に約20回だけ書き換える（速すぎると読めない記号のちらつきになる）
    if (t >= 0 && now - last > 48) {
      last = now;
      el.textContent = scrambleText(text, t);
    }
    requestAnimationFrame(step);
  };
  el.textContent = scrambleText(text, 0);
  requestAnimationFrame(step);
}

/** 画面の上から下へ、大きな稲妻を落とす（ターミナルの zap など） */
export function zapScreen({ delay = 0 }: { delay?: number } = {}) {
  if (prefersReducedMotion()) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const box = { left: window.scrollX, top: window.scrollY, width: document.documentElement.clientWidth, height };
  const x = width * (0.2 + Math.random() * 0.6);
  bolt(
    box,
    [x, -10],
    [x + (Math.random() * 2 - 1) * width * 0.15, height * (0.75 + Math.random() * 0.25)],
    width * 0.12,
    {
      delay,
      travel: 150,
      thickness: 3,
      branches: 4,
    },
  );
  const flash = document.createElement("div");
  flash.className = "zap-flash";
  document.body.append(flash);
  flash
    .animate(
      [
        { opacity: 0 },
        { opacity: 0.55, offset: 0.12 },
        { opacity: 0.05, offset: 0.3 },
        { opacity: 0.35, offset: 0.42 },
        { opacity: 0 },
      ],
      { duration: 520, delay: delay + 120, fill: "both" },
    )
    .finished.finally(() => flash.remove());
}
