"use client";

import { useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";
import { TONE_LABELS, TONE_ORDER, backgroundVars, toneColors, type ToneName } from "@/lib/scene/keyframes";
import { currentTone, makeWave, onTideChange } from "@/lib/scene/tide";

const swatchStyle = (tone: ToneName) => {
  const vars = Object.fromEntries(backgroundVars(toneColors(tone)));
  return {
    "--swatch-a": vars["--bg-2"],
    "--swatch-b": vars["--bg-3"],
    "--swatch-c": vars["--glow-1"],
  } as CSSProperties;
};

/**
 * セクションごとの背景の色を並べたパレット。押すと、その場所から波紋が広がって、背景がその色になる。
 * 長押しの波紋と同じ仕組みを、キーボードでも使えるようにする役目もある。今の背景の色に印を付ける。
 */
export function TidePalette() {
  const shown = useSyncExternalStore(onTideChange, currentTone, () => "top" as ToneName);

  const onClick = (tone: ToneName) => (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    makeWave(rect.left + rect.width / 2, rect.top + rect.height / 2, tone);
  };

  return (
    <div className="palette" role="group" aria-label="背景の色（押すと、その色の波紋が広がります）">
      {TONE_ORDER.map((tone) => (
        <button
          key={tone}
          type="button"
          className="palette__swatch"
          style={swatchStyle(tone)}
          aria-pressed={shown === tone}
          aria-label={`背景を ${TONE_LABELS[tone]} にする`}
          onClick={onClick(tone)}
        >
          <span className="palette__name" aria-hidden="true">
            {TONE_LABELS[tone]}
          </span>
        </button>
      ))}
    </div>
  );
}
