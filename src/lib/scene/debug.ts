// 開発者モード（ターミナルの debug で切り替え）の状態。3D（ScrollScene）が毎フレームの数字を書き、表示（DebugHud）が読む

type Listener = () => void;

export type SceneStats = {
  fps: number;
  /** スクロールの進み具合（sectionProgress の値） */
  progress: number;
  shapeA: string;
  shapeB: string;
  mix: number;
  tone: string;
  ripples: number;
  /** 描いた三角形（ワイヤーフレームのときは線）の数 */
  triangles: number;
  calls: number;
  dpr: number;
};

export const debug = {
  on: false,
  stats: {
    fps: 0,
    progress: 0,
    shapeA: "-",
    shapeB: "-",
    mix: 0,
    tone: "-",
    ripples: 0,
    triangles: 0,
    calls: 0,
    dpr: 1,
  } as SceneStats,
};

const listeners = new Set<Listener>();

export function setDebug(on: boolean) {
  if (debug.on === on) return;
  debug.on = on;
  document.documentElement.classList.toggle("is-debug", on);
  listeners.forEach((listener) => listener());
}

export function onDebugChange(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
