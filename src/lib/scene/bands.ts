// 実績の帯（ガラスの筒に事例名を印刷したもの）の寸法と、帯に貼る文字の画像

/** 帯の高さは、ページ上の1件分の枠（スロット）の高さのこの割合。残りは帯と帯のすき間 */
export const BAND_FILL = 0.72;
/** 文字の画像1枚の横:縦 */
export const BAND_ASPECT = 4;
/** 1周に文字の画像を何回入れるか（正面と、ガラス越しに見える裏側に1つずつ） */
export const BAND_COPIES = 2;
/** 文字の画像の大きさ（px） */
export const BAND_TEXTURE = { width: 1024, height: 256 } as const;

/**
 * スロットの高さ（px）から、帯の高さと半径（px）を求める。
 * 文字が縦横に伸び縮みしないよう、1周の長さ = 帯の高さ × 横:縦 × 回数 になる半径にする。
 */
export function bandSize(slotHeight: number) {
  const height = slotHeight * BAND_FILL;
  const radius = (height * BAND_ASPECT * BAND_COPIES) / (2 * Math.PI);
  return { height, radius };
}

/** 文字の画像の中で、事例名の中心がある位置（横方向の割合）。最初はここが正面に来るように回しておく */
export const TITLE_CENTER = 0.6;

export type BandContent = {
  no: number;
  titleEn: string;
  title: string;
  meta: string;
  tags: readonly string[];
};

type Fonts = { display: string; mono: string; jp: string };

/** 事例1件分の帯の文字を描く。文字は白、背景は黒（シェーダーでは文字の形だけを使う） */
export function drawBandTexture(content: BandContent, fonts: Fonts) {
  const { width: W, height: H } = BAND_TEXTURE;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";

  // 左の列：番号と技術のタグ
  ctx.textAlign = "left";
  ctx.font = `500 15px ${fonts.mono}`;
  ctx.fillText(`[ CASE ${String(content.no).padStart(2, "0")} ]`, 30, 70);
  content.tags.slice(0, 4).forEach((tag, i) => {
    ctx.fillText(`• ${tag.toUpperCase()}`, 30, 104 + i * 24);
  });

  // 中央：事例名（英字・大きく）。長い名前は幅に収まるように縮める
  const cx = W * TITLE_CENTER;
  const maxWidth = 700;
  ctx.textAlign = "center";
  ctx.font = `400 100px ${fonts.display}`;
  const measured = ctx.measureText(content.titleEn).width || maxWidth;
  const size = Math.min(140, (100 * maxWidth) / measured);
  ctx.font = `400 ${size}px ${fonts.display}`;
  ctx.fillText(content.titleEn, cx, 150);

  // 事例名の下：日本語の名前と、期間・役割
  ctx.font = `600 22px ${fonts.jp}`;
  ctx.fillText(content.title, cx, 194, maxWidth);
  ctx.font = `500 14px ${fonts.mono}`;
  ctx.fillText(content.meta, cx, 224, maxWidth);

  return canvas;
}
