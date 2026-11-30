"use client";

import { useEffect, useRef, useState } from "react";

const COUNT_MS = 1000;
const EXIT_MS = 900;

/** ページ内を移動してトップに戻ったときは出さない（ページを読み込み直したときだけ出す） */
let shownOnce = false;

/**
 * トップページを開いたときの短い読み込み表示（約1秒）。
 * JavaScriptが動かなくても、CSSのアニメーションで数秒後に消える。動きを減らす設定のときは出さない。
 */
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(() => shownOnce);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    shownOnce = true;
    const root = document.documentElement;
    // 動きを減らす設定のときは、CSSで非表示にしている
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    root.classList.add("is-loading");
    const started = performance.now();
    let frame = 0;
    let timer = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / COUNT_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      el.style.setProperty("--p", eased.toFixed(4));
      if (countRef.current) countRef.current.textContent = String(Math.round(eased * 100));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      el.dataset.done = "true";
      root.classList.remove("is-loading");
      timer = window.setTimeout(() => setGone(true), EXIT_MS);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      root.classList.remove("is-loading");
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={ref} className="loader" aria-hidden="true">
      <span className="loader__word">Loading</span>
      <span className="loader__track">
        <span className="loader__knob" />
      </span>
      <span className="loader__count">
        <span ref={countRef}>0</span>
        <sup>%</sup>
      </span>
    </div>
  );
}
