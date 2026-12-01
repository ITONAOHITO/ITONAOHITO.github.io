// スクロール位置とページから、3Dオブジェクトの形・位置・大きさ・濃さを決める（DOMやthree.jsに依存しない純粋な計算）

/**
 * 3Dの形の一覧。並び順はシェーダーの番号と同じ（shaders.ts の shapeById）。
 * セクションや事例の内容に合わせて、関連する形を選ぶ。
 */
export const SHAPES = [
  "sphere", // 球
  "torus", // 輪（つながる）
  "knot", // 結び目（フロントとバックをつなぐ）
  "mobius", // メビウスの帯
  "cube", // 角の丸い立方体
  "gear", // 歯車（自動化）
  "helix", // 二重らせん（人となり）
  "stack", // 積み重なった層（技術の積み重ね）
  "sheet", // 1枚の紙（履歴書）
  "horn", // メガホン（広告）
  "shield", // 盾（セキュリティ）
  "sparkle", // きらめき（AI）
  "spinner", // 3方向に分かれる形（振り分け）
  "window", // ブラウザの窓（Webサイト）
  "laptop", // ノートPC
  "infinity", // 無限のループ（くり返し改善する進め方）
  "hand", // 親指と小指を立てた「電話して」の手（お問い合わせ）
  "brush", // 絵筆（デザイン）
] as const;

export type ShapeName = (typeof SHAPES)[number];
export type Weights = number[];

/** 形ごとのおおよその半径。大きさをそろえるために使う（size 1 のとき、どの形もだいたい同じ大きさに見える） */
const EXTENT: Record<ShapeName, number> = {
  sphere: 1.15,
  torus: 1.42,
  knot: 1.43,
  mobius: 1.65,
  cube: 1.3,
  gear: 1.02,
  helix: 1.45,
  stack: 1.1,
  sheet: 1.2,
  horn: 1.15,
  shield: 1.2,
  sparkle: 1.25,
  spinner: 1.15,
  window: 1.4,
  laptop: 1.15,
  infinity: 1.45,
  hand: 1.3,
  brush: 1.3,
};

/**
 * 形ごとの見せ方。
 * spin：1 なら縦の軸でぐるぐる回す、0 なら正面を向いたまま左右に少し揺らす（板のような形は横から見ると細くなるため）
 * x・z：傾け方（ラジアン）、roll：正面を向いたまま回す（歯車や振り分けの形）
 */
type Pose = { spin: number; x: number; z: number; roll: number };
const POSE: Record<ShapeName, Pose> = {
  sphere: { spin: 1, x: 0.5, z: 0.2, roll: 0 },
  torus: { spin: 1, x: 0.5, z: 0.2, roll: 0 },
  knot: { spin: 1, x: 0.5, z: 0.2, roll: 0 },
  mobius: { spin: 1, x: 0.5, z: 0.2, roll: 0 },
  cube: { spin: 1, x: 0.5, z: 0.3, roll: 0 },
  gear: { spin: 0, x: 0.18, z: 0, roll: 1 },
  helix: { spin: 1, x: 0.12, z: 0.1, roll: 0 },
  stack: { spin: 1, x: 0.16, z: 0, roll: 0 },
  sheet: { spin: 0, x: 0.1, z: 0.08, roll: 0 },
  horn: { spin: 0, x: 0.2, z: 0.15, roll: 0 },
  shield: { spin: 0, x: 0.08, z: 0, roll: 0 },
  sparkle: { spin: 0, x: 0.05, z: 0, roll: 0.3 },
  spinner: { spin: 0, x: 0.12, z: 0, roll: 1 },
  window: { spin: 0, x: 0.12, z: 0, roll: 0 },
  laptop: { spin: 0, x: 0.62, z: 0, roll: 0 },
  infinity: { spin: 0, x: 0.15, z: 0, roll: 0 },
  hand: { spin: 0, x: 0.1, z: 0, roll: 0 },
  brush: { spin: 0, x: 0.22, z: 0, roll: 0 },
};

/** 重みで混ぜた見せ方 */
export function poseFor(weights: Weights): Pose {
  const pose = { spin: 0, x: 0, z: 0, roll: 0 };
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  SHAPES.forEach((name, i) => {
    const w = weights[i] / total;
    pose.spin += POSE[name].spin * w;
    pose.x += POSE[name].x * w;
    pose.z += POSE[name].z * w;
    pose.roll += POSE[name].roll * w;
  });
  return pose;
}

export function isShape(name: string | undefined): name is ShapeName {
  return SHAPES.includes(name as ShapeName);
}

export function shapeWeights(name: ShapeName): Weights {
  return SHAPES.map((s) => (s === name ? 1 : 0));
}

export type SceneState = {
  /** 形ごとの重み（合計1）。SHAPES と同じ並び */
  weights: Weights;
  /** 画面の横幅の半分を1としたときの位置 */
  x: number;
  /** 画面の高さの半分を1としたときの位置 */
  y: number;
  scale: number;
  noise: number;
  /** キャンバス全体の不透明度 */
  opacity: number;
  /** スクロールに合わせて足す回転（ラジアン） */
  tilt: number;
  /** 背景と立体の色（TONE_KEYS の順に、RGB を 0〜1 で並べたもの） */
  colors: number[];
  /** 立体の虹色をずらす量（0〜1） */
  hue: number;
};

type Layout = "wide" | "narrow";

// ---- 色 ---------------------------------------------------------------
// セクションごとに、背景のグラデーションと立体の色合いを変える。どれも淡い色にして、文字が読めるようにする

/** bg1〜bg3：背景の上・中・下、glow1・glow2：左下と右下のにじみ、tint：立体に映り込む空の色 */
export const TONE_KEYS = ["bg1", "bg2", "bg3", "glow1", "glow2", "tint"] as const;
type Tone = Record<(typeof TONE_KEYS)[number], string> & { hue: number };

const TONES = {
  // 最初の画面：青みのラベンダー
  top: { bg1: "#f6f8fd", bg2: "#e2e9fb", bg3: "#cdd8f6", glow1: "#d8c4f8", glow2: "#ffd6ec", tint: "#ccd6f7", hue: 0 },
  // 実績：すみれ色
  works: {
    bg1: "#f7f5fe",
    bg2: "#e9e2fb",
    bg3: "#d6c8f6",
    glow1: "#f2c9ea",
    glow2: "#c9d6fb",
    tint: "#d6c8f7",
    hue: 0.12,
  },
  // デザイン：バター
  designs: {
    bg1: "#fdfbf2",
    bg2: "#f8f0d6",
    bg3: "#efe0b4",
    glow1: "#ffd8c8",
    glow2: "#d8ecc8",
    tint: "#f2e2bb",
    hue: 0.24,
  },
  // プロフィール：ミント
  profile: {
    bg1: "#f3fbf9",
    bg2: "#dcf2ee",
    bg3: "#c2e5df",
    glow1: "#c9e6fb",
    glow2: "#e4f6c9",
    tint: "#bde9e0",
    hue: 0.36,
  },
  // 進め方：ピーチ
  approach: {
    bg1: "#fdf8f3",
    bg2: "#f8e8dc",
    bg3: "#f0d4c2",
    glow1: "#fbd6e2",
    glow2: "#fbe9b8",
    tint: "#f6d7c4",
    hue: 0.62,
  },
  // スキル：空色
  skills: {
    bg1: "#f2f8fd",
    bg2: "#dcecf9",
    bg3: "#c3dcf3",
    glow1: "#c6efe7",
    glow2: "#d6d2fb",
    tint: "#c4dff6",
    hue: 0.48,
  },
  // 最後：ローズ
  contact: {
    bg1: "#fdf4f8",
    bg2: "#f8e1ec",
    bg3: "#efc8da",
    glow1: "#d9d0fb",
    glow2: "#ffe3cc",
    tint: "#f2cbdc",
    hue: 0.85,
  },
} satisfies Record<string, Tone>;

export type ToneName = keyof typeof TONES;

/** 色の並び（ページの上から順）。長押しの波紋は、この順に次の色へ塗り替えていく */
export const TONE_ORDER: readonly ToneName[] = ["top", "works", "designs", "profile", "approach", "skills", "contact"];

/** 色の呼び名（パレットのボタンなどに出す） */
export const TONE_LABELS: Record<ToneName, string> = {
  top: "Lavender",
  works: "Violet",
  designs: "Butter",
  profile: "Mint",
  approach: "Peach",
  skills: "Sky",
  contact: "Rose",
};

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function toneColors(name: ToneName): number[] {
  return TONE_KEYS.flatMap((key) => hexToRgb(TONES[name][key]));
}

export function toneHue(name: ToneName): number {
  return TONES[name].hue;
}

/** 今の色（混ざっていてもよい）に、いちばん近い色の名前。背景の中間の色（bg2）と下の色（bg3）で比べる */
export function nearestTone(colors: readonly number[]): ToneName {
  const keys = [TONE_KEYS.indexOf("bg2") * 3, TONE_KEYS.indexOf("bg3") * 3];
  let best: ToneName = TONE_ORDER[0];
  let bestDistance = Infinity;
  for (const name of TONE_ORDER) {
    const tone = toneColors(name);
    let distance = 0;
    for (const k of keys) for (let c = 0; c < 3; c++) distance += (tone[k + c] - colors[k + c]) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = name;
    }
  }
  return best;
}

/** 色の並びで、name の次の色 */
export function nextTone(name: ToneName): ToneName {
  return TONE_ORDER[(TONE_ORDER.indexOf(name) + 1) % TONE_ORDER.length];
}

/** 背景の CSS の変数（--bg-1 など）に入れる値。3D のスクリプトと波紋で同じ値を使い、塗り替えの継ぎ目を見せない */
export const BACKGROUND_VARS = [
  ["--bg-1", "bg1"],
  ["--bg-2", "bg2"],
  ["--bg-3", "bg3"],
  ["--glow-1", "glow1"],
  ["--glow-2", "glow2"],
] as const;

export function backgroundVars(colors: readonly number[]): [string, string][] {
  return BACKGROUND_VARS.map(([name, key]) => [name, toneCss(colors, key)]);
}

/** 色の値（0〜1）を CSS の色に直す */
export function toneCss(colors: readonly number[], key: (typeof TONE_KEYS)[number]): string {
  const i = TONE_KEYS.indexOf(key) * 3;
  const [r, g, b] = colors.slice(i, i + 3).map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255));
  return `rgb(${r} ${g} ${b})`;
}

/** 色の値から、立体の色合い（tint）を取り出す */
export function toneTint(colors: readonly number[]): [number, number, number] {
  const i = TONE_KEYS.indexOf("tint") * 3;
  return [colors[i], colors[i + 1], colors[i + 2]];
}

/** 書きやすいように、形の名前と「見た目の大きさ」と色の名前で書く */
type Frame = {
  shape: ShapeName;
  x: number;
  y: number;
  size: number;
  noise?: number;
  opacity: number;
  tilt: number;
  tone: ToneName;
};

/** 事例ごとに虹色を少しずつずらす（帯と詳細ページで同じ色合いになるよう、形から決める） */
const workHue = (shape: ShapeName) => TONES.works.hue + (SHAPES.indexOf(shape) / SHAPES.length) * 0.8;

function toState(f: Frame): SceneState {
  return {
    weights: shapeWeights(f.shape),
    x: f.x,
    y: f.y,
    scale: f.size / EXTENT[f.shape],
    noise: f.noise ?? 0,
    opacity: f.opacity,
    tilt: f.tilt,
    colors: toneColors(f.tone),
    hue: f.tone === "works" ? workHue(f.shape) : TONES[f.tone].hue,
  };
}

type HomeFrames = {
  top: Frame;
  /** 実績の見出し：見出しと説明の帯を避けて、その下（帯の入り口）に小さく沈む */
  worksHead: Omit<Frame, "shape">;
  work: Omit<Frame, "shape">;
  after: Frame[];
  end: Frame;
};

const HOME: Record<Layout, HomeFrames> = {
  wide: {
    // 最初の画面：「電話して」の手。大きな見出しの間に置く
    top: { shape: "hand", x: 0.02, y: 0.02, size: 1.3, opacity: 1, tilt: 0, tone: "top" },
    worksHead: { x: 0, y: -0.66, size: 0.42, opacity: 1, tilt: 0.45, tone: "works" },
    // 実績：帯の内側で、正面に来た事例の形になる
    work: { x: 0, y: 0, size: 0.82, opacity: 1, tilt: 0.9, tone: "works" },
    after: [
      { shape: "brush", x: -0.6, y: 0.05, size: 1.1, opacity: 0.95, tilt: 1.4, tone: "designs" }, // デザイン：絵筆
      { shape: "helix", x: 0.6, y: 0.0, size: 1.15, opacity: 0.95, tilt: 1.8, tone: "profile" }, // プロフィール
      { shape: "infinity", x: -0.6, y: 0.05, size: 1.05, opacity: 0.95, tilt: 2.6, tone: "approach" }, // 開発の進め方
      { shape: "stack", x: 0.62, y: 0.0, size: 1.0, opacity: 0.9, tilt: 3.4, tone: "skills" }, // スキル
      { shape: "torus", x: 0.0, y: 0.04, size: 1.53, opacity: 1, tilt: 4.2, tone: "contact" }, // 最後：丸いボタンを囲む輪
    ],
    // ページの一番下：輪はフォームの後ろへ上がり、下のリンクや注記と重ならないようにする
    end: { shape: "torus", x: 0.0, y: 0.5, size: 1.2, opacity: 0.75, tilt: 4.8, tone: "contact" },
  },
  narrow: {
    // 狭い画面：最初は見出しの下の空き（CSSで空けている）に置き、そのあとは文字と重なるので薄くする
    top: { shape: "hand", x: 0.0, y: 0.1, size: 1.3, opacity: 1, tilt: 0, tone: "top" },
    worksHead: { x: 0, y: -0.7, size: 0.55, opacity: 1, tilt: 0.45, tone: "works" },
    work: { x: 0, y: 0, size: 1.2, opacity: 1, tilt: 0.9, tone: "works" },
    after: [
      { shape: "brush", x: -0.2, y: 0.2, size: 1.2, opacity: 0.45, tilt: 1.4, tone: "designs" },
      { shape: "helix", x: 0.2, y: 0.2, size: 1.3, opacity: 0.45, tilt: 1.8, tone: "profile" },
      { shape: "infinity", x: -0.2, y: 0.2, size: 1.1, opacity: 0.45, tilt: 2.6, tone: "approach" },
      { shape: "stack", x: 0.2, y: 0.2, size: 1.05, opacity: 0.45, tilt: 3.4, tone: "skills" },
      { shape: "torus", x: 0.0, y: 0.1, size: 1.42, opacity: 0.85, tilt: 4.2, tone: "contact" },
    ],
    end: { shape: "torus", x: 0.0, y: 0.55, size: 1.1, opacity: 0.6, tilt: 4.8, tone: "contact" },
  },
};

/**
 * トップページの状態の並び：
 * 最初の画面 → 実績の見出し → 事例の帯（1本ずつ）→ デザイン → プロフィール → 進め方 → スキル → 最後 → ページの一番下。
 * 帯の数だけ「実績」の状態が並び、正面に来た帯の事例の形になる。見出しでは、最初の帯の形になり始める。
 */
export function homeKeyframes(layout: Layout, workShapes: readonly ShapeName[]): SceneState[] {
  const h = HOME[layout];
  const worksHead = { ...h.worksHead, shape: workShapes[0] ?? "sphere" };
  return [h.top, worksHead, ...workShapes.map((shape) => ({ ...h.work, shape })), ...h.after, h.end].map(toState);
}

/** トップページで、事例の帯の最初の状態が何番目か（最初の画面と実績の見出しのあと） */
export const FIRST_WORK_FRAME = 2;

/** 事例の詳細ページ：最初は見出しの右に大きく、読み進めると右下に小さく薄く */
export function detailKeyframes(layout: Layout, shape: ShapeName): SceneState[] {
  const frames: Frame[] =
    layout === "wide"
      ? [
          { shape, x: 0.6, y: 0.18, size: 0.9, opacity: 1, tilt: 0.4, tone: "works" },
          { shape, x: 0.88, y: -0.5, size: 0.55, opacity: 0.45, tilt: 1.6, tone: "works" },
        ]
      : [
          { shape, x: 0.55, y: 0.42, size: 0.8, opacity: 0.6, tilt: 0.4, tone: "works" },
          { shape, x: 0.6, y: -0.6, size: 0.8, opacity: 0.25, tilt: 1.6, tone: "works" },
        ];
  return frames.map(toState);
}

/** そのほかのページ（404など） */
export function plainKeyframes(): SceneState[] {
  return [toState({ shape: "knot", x: 0.45, y: 0.1, size: 1.0, opacity: 0.6, tilt: 0, tone: "top" })];
}

export function layoutFor(width: number, height: number): Layout {
  return width >= 900 && width / height > 1 ? "wide" : "narrow";
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** セクションの基準の位置。数1つはその点、[始め, 終わり] はその間ずっと同じ状態を保つ */
export type Anchor = number | readonly [number, number];

/**
 * 画面中央の線（docY）が、どの基準とどの基準の間にあるかを小数で返す。
 * 例：1.5 → 2番目と3番目の中間。範囲で渡した基準の中では、ずっと整数（その基準）になる
 */
export function sectionProgress(anchors: readonly Anchor[], docY: number): number {
  const spans = anchors.map((a) => (typeof a === "number" ? ([a, a] as const) : a));
  if (spans.length === 0) return 0;
  if (docY <= spans[0][1]) return 0;
  for (let i = 0; i < spans.length - 1; i++) {
    const end = spans[i][1];
    const [start, stop] = spans[i + 1];
    if (docY < start) return i + clamp01((docY - end) / Math.max(1e-6, start - end));
    if (docY <= stop) return i + 1;
  }
  return spans.length - 1;
}

/** セクションの見出しの上端が、画面のこの高さ（上端0〜下端1）まで来たときには、そのセクションの形に変わり終えている */
export const TITLE_ARRIVE = 0.7;
/** セクションの下端が、画面のこの高さまで上がってきたら（終わりが見えたら）、次のセクションの形へ変わり始める */
export const SECTION_LEAVE = 1.0;

/** トップページの基準を決めるために、ページから測る位置（どれもページの先頭からの px） */
export type HomeMeasure = {
  /** 画面の高さ */
  viewport: number;
  hero: { center: number; bottom: number };
  works: { titleTop: number; headCenter: number; bottom: number };
  /** 事例の帯。center：帯の中心、hold：中心から上下にこの距離の間は形を止める */
  bands: readonly { center: number; hold: number }[];
  /** 実績のあとのセクション（お問い合わせより前） */
  sections: readonly { titleTop: number; bottom: number }[];
  contact: { titleTop: number; center: number };
  /** ページの一番下までスクロールしたときの、画面中央の位置 */
  pageEnd: number;
};

/**
 * トップページの基準（homeKeyframes の状態と同じ並び）。
 * どのセクションも、見出しが画面に来るまでに形が変わり終え、セクションの終わりが見えるまでその形のまま止める。
 * 形が変わるのは、セクションの終わりから次のセクションの見出しまでの間だけ。
 * 基準の位置は、画面中央の線（sectionProgress の docY）で表す。
 */
export function homeAnchors(m: HomeMeasure): Anchor[] {
  const h = m.viewport;
  // 見出しの上端が画面の TITLE_ARRIVE の高さに来たときの、画面中央の位置
  const arrive = (titleTop: number) => titleTop + (0.5 - TITLE_ARRIVE) * h;
  // セクションの下端が画面の SECTION_LEAVE の高さに来たときの、画面中央の位置
  const leave = (bottom: number) => bottom + (0.5 - SECTION_LEAVE) * h;

  const spans: [number, number][] = [];
  // 前の基準と重ならないように並べる（短いセクションでは、止める間がなくなることもある）
  const push = (start: number, end: number) => {
    const s = spans.length > 0 ? Math.max(start, spans[spans.length - 1][1] + 1) : start;
    spans.push([s, Math.max(s, end)]);
  };

  push(m.hero.center, leave(m.hero.bottom));
  // 実績の見出し：見出しが来るまでに、見出しの下に小さく沈んだ最初の事例の形になる
  push(arrive(m.works.titleTop), m.works.headCenter);
  // 事例の帯：帯が中央にある間は止める。最後の帯の形は、実績の終わりが見えるまで保つ
  m.bands.forEach((band, i) => {
    const isLast = i === m.bands.length - 1;
    push(
      band.center - band.hold,
      isLast ? Math.max(band.center + band.hold, leave(m.works.bottom)) : band.center + band.hold,
    );
  });
  for (const section of m.sections) push(arrive(section.titleTop), leave(section.bottom));
  // お問い合わせ：見出しが来るまでに輪になり、ページの一番下では輪のまま上へ寄る
  push(arrive(m.contact.titleTop), m.contact.center);
  push(m.pageEnd, m.pageEnd);
  return spans.map(([start, end]) => (start === end ? start : ([start, end] as const)));
}

export function blendState(a: SceneState, b: SceneState, t: number): SceneState {
  return {
    weights: a.weights.map((w, i) => lerp(w, b.weights[i], t)),
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    scale: lerp(a.scale, b.scale, t),
    noise: lerp(a.noise, b.noise, t),
    opacity: lerp(a.opacity, b.opacity, t),
    tilt: lerp(a.tilt, b.tilt, t),
    colors: a.colors.map((c, i) => lerp(c, b.colors[i], t)),
    hue: lerp(a.hue, b.hue, t),
  };
}

/**
 * 進み具合（sectionProgress の値）から、目標の状態を求める。
 * 基準の付近では形が止まって見えるように緩急を付ける。
 */
export function stateAt(progress: number, frames: readonly SceneState[]): SceneState {
  const i = Math.min(frames.length - 1, Math.max(0, Math.floor(progress)));
  const next = Math.min(frames.length - 1, i + 1);
  return blendState(frames[i], frames[next], smooth(clamp01(progress - i)));
}

/** 現在の状態を目標に近づける（フレームレートに左右されない減衰） */
export function damp(current: SceneState, target: SceneState, dt: number, speed = 5): SceneState {
  return blendState(current, target, 1 - Math.exp(-speed * dt));
}

/** シェーダーには、重みの大きい2つの形と、その混ぜ具合だけを渡す（形の計算を2回で済ませる） */
export function topTwo(weights: Weights): { a: number; b: number; mix: number } {
  let a = 0;
  let b = -1;
  for (let i = 1; i < weights.length; i++) {
    if (weights[i] > weights[a]) {
      b = a;
      a = i;
    } else if (b < 0 || weights[i] > weights[b]) {
      b = i;
    }
  }
  const wa = weights[a];
  const wb = b < 0 ? 0 : weights[b];
  return { a, b: b < 0 ? a : b, mix: wa + wb > 0 ? wb / (wa + wb) : 0 };
}
