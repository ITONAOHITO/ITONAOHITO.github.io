// 長押しの「波紋」の状態を、波紋を描く部品（Tide）・色のパレット・3D（ScrollScene）で共有する小さな入れ物
import { nextTone, toneColors, toneHue, type ToneName } from "./keyframes";

type Listener = () => void;

export type Ripple = {
  id: number;
  /** 押した場所（画面の左上からの px） */
  x: number;
  y: number;
  /** 始まった時刻（performance.now()） */
  start: number;
  /** 広がりきるまでの秒数 */
  duration: number;
  /** 広がりきったときの半径（画面のいちばん遠い角まで） */
  reach: number;
  /** 塗り替える色。null は輪だけの波（あとを追う小さな波） */
  tone: ToneName | null;
  /** 輪の強さ（0〜1） */
  amp: number;
};

/** 波紋が画面を覆ったあと、背景をその色に塗り替えておく。スクロールして離れると、セクションの色に戻る */
export type Override = {
  tone: ToneName;
  colors: number[];
  hue: number;
  /** 塗り替えたときのスクロール位置 */
  scrollY: number;
};

export const tide = {
  ripples: [] as Ripple[],
  override: null as Override | null,
  /** 今の背景に近い色の名前（パレットで今の色に印を付ける） */
  shown: "top" as ToneName,
};

const listeners = new Set<Listener>();
const emit = () => listeners.forEach((listener) => listener());

export function onTideChange(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 波紋の半径。最初は速く、だんだんゆっくり広がる */
export function rippleRadius(ripple: Ripple, now: number): number {
  const p = rippleProgress(ripple, now);
  return ripple.reach * (1 - (1 - p) ** 2.2);
}

export function rippleProgress(ripple: Ripple, now: number): number {
  return Math.min(1, Math.max(0, (now - ripple.start) / (ripple.duration * 1000)));
}

/** (x, y) から画面のいちばん遠い角までの距離 */
export function farthestCorner(x: number, y: number, width: number, height: number): number {
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
}

let nextId = 1;

/** 今の背景の色：塗り替えていればその色、なければスクロールで決まるセクションの色 */
export function currentTone(): ToneName {
  return tide.override?.tone ?? tide.shown;
}

/** 次に塗る色：広がっている途中の波紋があればその次、なければ今の背景の次 */
export function upcomingTone(): ToneName {
  const last = [...tide.ripples].reverse().find((r) => r.tone);
  return nextTone(last?.tone ?? currentTone());
}

/**
 * (x, y) から波紋を起こす。tone を省くと、色の並びで次の色にする。
 * 塗る波のあとに、輪だけの小さな波を2つ続けて、水面らしく見せる。
 */
export function makeWave(x: number, y: number, tone: ToneName = upcomingTone()) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const reach = farthestCorner(x, y, width, height) + 40;
  const duration = Math.min(2.1, Math.max(1.2, reach / 900));
  const now = performance.now();
  tide.ripples.push({ id: nextId++, x, y, start: now, duration, reach, tone, amp: 1 });
  for (const [delay, amp] of [
    [0.16, 0.55],
    [0.34, 0.3],
  ] as const) {
    tide.ripples.push({ id: nextId++, x, y, start: now + delay * 1000, duration, reach, tone: null, amp });
  }
  emit();
}

/** 波紋が画面を覆ったら、背景をその色にしておく */
export function settleTone(tone: ToneName) {
  tide.override = { tone, colors: toneColors(tone), hue: toneHue(tone), scrollY: window.scrollY };
  emit();
}

export function clearOverride() {
  if (!tide.override) return;
  tide.override = null;
  emit();
}

export function removeRipple(id: number) {
  tide.ripples = tide.ripples.filter((r) => r.id !== id);
}

export function setShownTone(tone: ToneName) {
  if (tide.shown === tone) return;
  tide.shown = tone;
  emit();
}
