// 「Designs」に載せるデザインの画像を作る。
//
//   node scripts/design-images.mjs <元画像のフォルダ> [作品の slug ...]
//
// slug を書くと、その作品だけを作り直す（ほかの作品の画像と一覧はそのまま残す）。元画像のフォルダには、その作品の元画像だけあればよい。
//
// 元画像（Figma から書き出した PNG や、アプリの画面を撮った PNG）は、氏名などを隠す前のものなのでリポジトリに入れない。
// このスクリプトが、次のものを作る。
//   - 氏名などをぼかした画像を、読み込みやすい長さに切って WebP にしたもの（public/designs/<slug>/）
//   - カードの中で動かすプレビュー（ページの上のほうだけ）
//   - 寸法とファイルの一覧（src/data/design-images.json）
//   - 画面の一部を切り出して並べた「抜粋」の画像（device: "board"。見切れやすいアプリの画面に使う）
//
// sharp は Next.js と一緒に入っているものを使う。
// Figma から 2 倍で書き出した画像に差し替えるときは、SHOTS の scale を 2 にして、もう一度実行する。

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const SOURCE = process.argv[2];
const ONLY = process.argv.slice(3);
if (!SOURCE) {
  console.error("使い方: node scripts/design-images.mjs <元画像のフォルダ> [作品の slug ...]");
  process.exit(1);
}
const PUBLIC_DIR = "public/designs";
const DATA_FILE = "src/data/design-images.json";

/** 長いページは、この高さ（デザイン上の px）ごとに切る。1 枚の画像が大きすぎると、スマホで表示できないことがある */
const CHUNK = 3000;
/** カードのプレビューに使う、ページの上からの高さ（デザイン上の px） */
const PREVIEW = 1800;

/**
 * 載せる画面。
 * file：元画像のファイル名、scale：元画像がデザインの何倍で書き出されているか、
 * crop：元画像のうち使う範囲の高さ（デザイン上の px、省略なら全体）、
 * mask：ぼかす範囲（デザイン上の px。実在の方の氏名など）
 * board：画面の一部（parts）を切り出して、縦に並べた1枚の画像にする。
 *   parts の crop は元画像の中の範囲（デザイン上の px）、fade は切った端を透明にぼかす向き（見切れを自然に見せる）
 */
const SHOTS = {
  "new-graduate": [
    {
      id: "sp",
      device: "sp",
      label: "スマホ",
      file: "new-graduate.png",
      scale: 1,
      // 社員インタビューのイニシャル
      mask: [
        { x: 20, y: 7632, w: 54, h: 30 },
        { x: 356, y: 7632, w: 34, h: 30 },
      ],
    },
  ],
  "ai-career-diagnosis": [{ id: "sp", device: "sp", label: "スマホ", file: "ai-career-diagnosis.png", scale: 1 }],
  "sales-lp": [{ id: "sp", device: "sp", label: "スマホ", file: "sales-lp.png", scale: 1 }],
  "care-home": [{ id: "sp", device: "sp", label: "スマホ", file: "care-home.png", scale: 1 }],
  "lervan-lp": [{ id: "sp", device: "sp", label: "スマホ", file: "lervan-lp.png", scale: 1 }],
  "startup-lp": [{ id: "sp", device: "sp", label: "スマホ", file: "startup-lp.png", scale: 1 }],
  "hr-recruit": [
    {
      id: "sp",
      device: "sp",
      label: "スマホ",
      file: "hr-recruit.png",
      scale: 1,
      mask: [
        // 先輩社員のイニシャル（3人）と、写真の上のローマ字の氏名（2人。年と入社の文字に重なる部分は避ける）
        { x: 38, y: 1950, w: 30, h: 78 },
        { x: 328, y: 2893, w: 28, h: 80 },
        { x: 36, y: 3852, w: 28, h: 82 },
        { x: 16, y: 2852, w: 242, h: 16 },
        { x: 140, y: 2868, w: 118, h: 14 },
        { x: 88, y: 3799, w: 303, h: 16 },
        { x: 210, y: 3815, w: 181, h: 15 },
        // 取引先の社名（ロゴ・見出し・本文・ボタン）
        { x: 187, y: 372, w: 60, h: 22 },
        { x: 20, y: 1010, w: 62, h: 23 },
        { x: 129, y: 1525, w: 61, h: 23 },
        { x: 118, y: 1739, w: 47, h: 19 },
        { x: 113, y: 1856, w: 62, h: 24 },
        { x: 59, y: 2160, w: 49, h: 22 },
        { x: 140, y: 2373, w: 52, h: 20 },
        { x: 11, y: 2449, w: 53, h: 21 },
        { x: 228, y: 3317, w: 54, h: 21 },
        { x: 14, y: 4320, w: 53, h: 21 },
        { x: 118, y: 4748, w: 47, h: 19 },
        { x: 155, y: 4951, w: 50, h: 21 },
        { x: 214, y: 5372, w: 50, h: 21 },
        { x: 118, y: 6184, w: 47, h: 19 },
        { x: 43, y: 7644, w: 52, h: 20 },
        { x: 43, y: 7717, w: 52, h: 20 },
        { x: 239, y: 9624, w: 50, h: 21 },
        { x: 118, y: 9926, w: 47, h: 19 },
        { x: 150, y: 10940, w: 90, h: 35 },
        { x: 204, y: 10993, w: 48, h: 21 },
        { x: 165, y: 11114, w: 60, h: 16 },
        // 取引先の住所（勤務地とフッター）
        { x: 27, y: 7668, w: 325, h: 22 },
        { x: 27, y: 7742, w: 320, h: 45 },
        { x: 158, y: 11035, w: 78, h: 21 },
        { x: 62, y: 11059, w: 272, h: 22 },
      ],
    },
  ],
  "perk-recruit": [
    {
      id: "sp",
      device: "sp",
      label: "スマホ",
      file: "perk-recruit.png",
      scale: 1,
      // 提携先の代表の氏名（写真の上と本文）、社員の氏名（2 か所）
      mask: [
        { x: 254, y: 1664, w: 102, h: 27 },
        { x: 232, y: 1757, w: 36, h: 25 },
        { x: 22, y: 6432, w: 50, h: 20 },
        { x: 209, y: 6432, w: 51, h: 20 },
      ],
    },
  ],
  "office-agent": [{ id: "sp", device: "sp", label: "スマホ", file: "office-agent.png", scale: 1 }],
  "it-agent": [{ id: "sp", device: "sp", label: "スマホ", file: "it-agent.png", scale: 2 }],
  // アプリの画面は長く、下に固定のボタンがあって見切れるので、ファーストビューと、入力画面の抜粋にする
  "resume-app": [
    { id: "fv-pc", device: "pc", label: "PC・ファーストビュー", file: "resume-lp-pc-fv.png", scale: 2 },
    { id: "fv-sp", device: "sp", label: "スマホ・ファーストビュー", file: "resume-lp-sp-fv.png", scale: 2 },
    {
      id: "answers",
      device: "board",
      label: "入力画面（抜粋）",
      scale: 2,
      board: { width: 760, padding: 40, gap: 28, radius: 16, background: ["#2b2550", "#3f3668"] },
      parts: [
        // 13のステップと進み具合
        { file: "resume-app-pc-career.png", crop: { x: 32, y: 98, w: 868, h: 202 }, fade: "right" },
        // 職務経歴の入力（回答）
        { file: "resume-app-pc-career.png", crop: { x: 32, y: 323, w: 674, h: 1024 } },
        // 入力と同時に更新される履歴書のプレビュー
        { file: "resume-app-pc-career.png", crop: { x: 737, y: 322, w: 667, h: 945 }, fade: "bottom" },
        // 職務要約（AIで下書きを作れる）
        { file: "resume-app-pc-summary.png", crop: { x: 32, y: 323, w: 674, h: 358 } },
        // 職務経歴書のプレビュー
        { file: "resume-app-pc-summary-career-doc.png", crop: { x: 737, y: 322, w: 667, h: 700 }, fade: "bottom" },
      ],
    },
  ],
};

/** 指定の範囲を強くぼかした画像を返す */
async function masked(file, scale, crop, masks = []) {
  let image = sharp(join(SOURCE, file));
  const meta = await image.metadata();
  const height = crop ? Math.min(meta.height, Math.round(crop * scale)) : meta.height;
  let buffer = await image.extract({ left: 0, top: 0, width: meta.width, height }).png().toBuffer();
  if (masks.length > 0) {
    const patches = await Promise.all(
      masks.map(async (m) => {
        const left = Math.max(0, Math.round(m.x * scale));
        const top = Math.max(0, Math.round(m.y * scale));
        const width = Math.min(meta.width - left, Math.round(m.w * scale));
        const h = Math.min(height - top, Math.round(m.h * scale));
        const input = await sharp(buffer)
          .extract({ left, top, width, height: h })
          .blur(7 * scale)
          .png()
          .toBuffer();
        return { input, left, top };
      }),
    );
    buffer = await sharp(buffer).composite(patches).png().toBuffer();
  }
  return { buffer, width: meta.width, height };
}

/** 角を丸め、fade の向きに端を透明にする */
async function roundPart(buffer, width, height, radius, fade) {
  const gradient =
    fade === "bottom"
      ? `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.78" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
      : fade === "right"
        ? `<linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0.8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
        : "";
  const fill = gradient ? "url(#g)" : "#fff";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs>${gradient}</defs><rect width="${width}" height="${height}" rx="${radius}" fill="${fill}"/></svg>`;
  return sharp(buffer)
    .ensureAlpha()
    .composite([{ input: Buffer.from(svg), blend: "dest-in" }])
    .png()
    .toBuffer();
}

/** 画面の一部を切り出し、背景の上に縦に並べた1枚の画像を作る */
async function composeBoard(shot) {
  const { width, padding, gap, radius, background } = shot.board;
  const s = shot.scale;
  const inner = (width - padding * 2) * s;
  const parts = [];
  for (const part of shot.parts) {
    const { x, y, w, h } = part.crop;
    const height = Math.round((h * inner) / w);
    const cut = await sharp(join(SOURCE, part.file))
      .extract({ left: x * s, top: y * s, width: w * s, height: h * s })
      .resize({ width: inner, height })
      .png()
      .toBuffer();
    parts.push({ input: await roundPart(cut, inner, height, radius * s, part.fade), height, fade: part.fade });
  }
  const total = parts.reduce((sum, p) => sum + p.height, 0) + (parts.length - 1) * gap * s + padding * 2 * s;
  const full = width * s;
  const backdrop = `<svg xmlns="http://www.w3.org/2000/svg" width="${full}" height="${total}"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${background[0]}"/><stop offset="1" stop-color="${background[1]}"/></linearGradient></defs><rect width="${full}" height="${total}" fill="url(#b)"/></svg>`;
  const layers = [];
  let top = padding * s;
  for (const part of parts) {
    // 切り口をぼかさない部品には、うっすら影を付けて浮かせる
    if (!part.fade) {
      const shadow = await sharp({
        create: { width: inner, height: part.height, channels: 4, background: { r: 8, g: 6, b: 28, alpha: 0.55 } },
      })
        .png()
        .toBuffer();
      const rounded = await roundPart(shadow, inner, part.height, radius * s);
      layers.push({
        input: await sharp(rounded)
          .blur(14 * s)
          .png()
          .toBuffer(),
        left: padding * s,
        top: top + 10 * s,
      });
    }
    layers.push({ input: part.input, left: padding * s, top });
    top += part.height + gap * s;
  }
  const buffer = await sharp(Buffer.from(backdrop)).composite(layers).png().toBuffer();
  return { buffer, width: full, height: total };
}

const unknown = ONLY.filter((slug) => !(slug in SHOTS));
if (unknown.length > 0) {
  console.error(`SHOTS にない作品です: ${unknown.join(", ")}`);
  process.exit(1);
}

// slug を書いたときは、その作品の画像だけを消して作り直し、一覧のほかの作品はそのまま使う
const manifest = ONLY.length > 0 ? JSON.parse(readFileSync(DATA_FILE, "utf8")) : {};
if (ONLY.length > 0) {
  for (const slug of ONLY) rmSync(join(PUBLIC_DIR, slug), { recursive: true, force: true });
} else {
  rmSync(PUBLIC_DIR, { recursive: true, force: true });
}
const targets = Object.entries(SHOTS).filter(([slug]) => ONLY.length === 0 || ONLY.includes(slug));

for (const [slug, shots] of targets) {
  mkdirSync(join(PUBLIC_DIR, slug), { recursive: true });
  manifest[slug] = [];
  for (const shot of shots) {
    const { buffer, width, height } = shot.board
      ? await composeBoard(shot)
      : await masked(shot.file, shot.scale, shot.crop, shot.mask);
    const cssWidth = Math.round(width / shot.scale);
    const cssHeight = Math.round(height / shot.scale);

    // ページ全体を、一定の高さごとに切って書き出す
    const chunks = [];
    const step = CHUNK * shot.scale;
    for (let top = 0, i = 0; top < height; top += step, i++) {
      const h = Math.min(step, height - top);
      const name = `${shot.id}-${i + 1}.webp`;
      await sharp(buffer)
        .extract({ left: 0, top, width, height: h })
        .webp({ quality: 82 })
        .toFile(join(PUBLIC_DIR, slug, name));
      chunks.push({ src: `/designs/${slug}/${name}`, height: Math.round(h / shot.scale) });
    }

    // カードのプレビュー：ページの上のほう
    const previewHeight = Math.min(height, PREVIEW * shot.scale);
    const previewName = `${shot.id}-preview.webp`;
    await sharp(buffer)
      .extract({ left: 0, top: 0, width, height: previewHeight })
      .webp({ quality: 78 })
      .toFile(join(PUBLIC_DIR, slug, previewName));

    manifest[slug].push({
      id: shot.id,
      device: shot.device,
      label: shot.label,
      width: cssWidth,
      height: cssHeight,
      chunks,
      preview: { src: `/designs/${slug}/${previewName}`, height: Math.round(previewHeight / shot.scale) },
    });
    console.log(`${slug}/${shot.id}: ${cssWidth}×${cssHeight}（${chunks.length} 枚）`);
  }
}

// 一覧は SHOTS の順にそろえる
const ordered = Object.fromEntries(
  Object.keys(SHOTS)
    .filter((slug) => manifest[slug])
    .map((slug) => [slug, manifest[slug]]),
);
writeFileSync(DATA_FILE, JSON.stringify(ordered, null, 2) + "\n");
console.log(`→ ${DATA_FILE}`);
