"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { debug, onDebugChange, setDebug, type SceneStats } from "@/lib/scene/debug";

const isOn = () => debug.on;

/**
 * 開発者モードの表示。3D は骨組み（ワイヤーフレーム）になり、ここに動きの数字を出す。
 * ターミナルの debug か「`」キーで切り替える。
 */
export function DebugHud() {
  const on = useSyncExternalStore(onDebugChange, isOn, () => false);
  const [stats, setStats] = useState<SceneStats | null>(null);

  // 数字は 1秒に5回だけ読み直す（毎フレーム描き直すと、それ自体が重くなる）
  useEffect(() => {
    if (!on) return;
    const timer = window.setInterval(() => setStats({ ...debug.stats }), 200);
    return () => window.clearInterval(timer);
  }, [on]);

  if (!on) return null;
  const s = stats ?? debug.stats;
  const rows: [string, string][] = [
    ["fps", s.fps.toFixed(0)],
    ["scroll", s.progress.toFixed(2)],
    ["shape", s.shapeA === s.shapeB || s.mix < 0.01 ? s.shapeA : `${s.shapeA} → ${s.shapeB} ${s.mix.toFixed(2)}`],
    ["tone", s.tone],
    ["ripples", String(s.ripples)],
    ["draw", `${(s.triangles / 1000).toFixed(1)}k prims · ${s.calls} calls`],
    ["dpr", s.dpr.toFixed(2)],
  ];

  return (
    <aside className="debug-hud" aria-label="開発者モード">
      <header>
        <span>DEBUG</span>
        <button type="button" onClick={() => setDebug(false)}>
          閉じる
        </button>
      </header>
      <dl>
        {rows.map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>3D はワイヤーフレーム表示。「`」キーでも切り替えられます</p>
    </aside>
  );
}
