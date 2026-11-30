// 稲妻の形と、文字を崩して戻す途中の文字列を作る（DOM に依存しない純粋な計算）

export type Point = readonly [number, number];
export type Random = () => number;

/** 決まった順に数を返す乱数（同じ seed なら同じ形になる。テストに使う） */
export function seeded(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 線の長さから、何回半分に分けるかを決める（1区間がおよそ step px になるまで。3〜8回） */
export function depthFor(length: number, step = 14): number {
  return Math.min(8, Math.max(3, Math.ceil(Math.log2(Math.max(1, length) / step))));
}

/**
 * 中点変位法で稲妻の線を作る。
 * 2点の間を半分に分け、その真ん中を線と垂直な向きにずらす。これを depth 回くり返し、ずらす幅は毎回半分にする。
 * spread は最初にずらす幅の最大（px）。点の数は 2^depth + 1 になる。
 */
export function boltPoints(
  from: Point,
  to: Point,
  spread: number,
  depth: number,
  random: Random = Math.random,
): Point[] {
  let points: Point[] = [from, to];
  let offset = spread;
  for (let level = 0; level < depth; level++) {
    const next: Point[] = [points[0]];
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, ay] = points[i];
      const [bx, by] = points[i + 1];
      const length = Math.hypot(bx - ax, by - ay) || 1;
      // 線と垂直な向き
      const nx = -(by - ay) / length;
      const ny = (bx - ax) / length;
      const shift = (random() * 2 - 1) * offset;
      next.push([(ax + bx) / 2 + nx * shift, (ay + by) / 2 + ny * shift], points[i + 1]);
    }
    points = next;
    offset /= 2;
  }
  return points;
}

/**
 * 本流の途中から分かれる枝。本流の 15〜75% の位置から、本流の向きを少し曲げた方向へ、短く伸ばす。
 * 戻り値の start は、枝が本流の何番目の点から出ているか（光が届く時刻をそろえるのに使う）。
 */
export function boltBranches(
  main: readonly Point[],
  count: number,
  random: Random = Math.random,
): { start: number; points: Point[] }[] {
  if (main.length < 3) return [];
  const [fx, fy] = main[0];
  const [tx, ty] = main[main.length - 1];
  const length = Math.hypot(tx - fx, ty - fy);
  const angle = Math.atan2(ty - fy, tx - fx);
  return Array.from({ length: count }, () => {
    const start = Math.floor((0.15 + random() * 0.6) * (main.length - 1));
    const turn = (random() < 0.5 ? -1 : 1) * (0.35 + random() * 0.55);
    const size = length * (0.12 + random() * 0.22);
    const [sx, sy] = main[start];
    const end: Point = [sx + Math.cos(angle + turn) * size, sy + Math.sin(angle + turn) * size];
    return { start, points: boltPoints(main[start], end, size * 0.22, depthFor(size, 10), random) };
  });
}

/** 点の並びを SVG の path の d にする */
export function toPath(points: readonly Point[]): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
}

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+=<>/\\";

/**
 * 文字を崩して戻す（デコードする）途中の文字列。t は 0〜1 の進み具合。
 * 英数字だけを記号に入れ替え、左から順に元の文字へ戻す。括弧・空白・日本語はそのまま。
 */
export function scrambleText(text: string, t: number, random: Random = Math.random): string {
  if (t >= 1) return text;
  const chars = [...text];
  return chars
    .map((char, i) => {
      const settleAt = 0.25 + (0.7 * i) / Math.max(1, chars.length);
      if (t >= settleAt || !/[A-Za-z0-9]/.test(char)) return char;
      return GLYPHS[Math.floor(random() * GLYPHS.length)];
    })
    .join("");
}
