"use client";

import { useEffect, useRef } from "react";
import { backgroundVars, toneColors } from "@/lib/scene/keyframes";
import {
  makeWave,
  onTideChange,
  removeRipple,
  rippleProgress,
  rippleRadius,
  settleTone,
  tide,
  type Ripple,
} from "@/lib/scene/tide";

/** 押してから波紋が始まるまで（これより短いクリックや、すぐ動かす文字の選択では始めない） */
const HOLD_DELAY = 280;
/** 押し続けている間、この間隔で次の波紋を起こす */
const REPEAT = 1250;
/** 波紋が始まる前に、これ以上動かしたら長押しではないとみなす（px） */
const MOVE_TOLERANCE = 10;

/** リンクやボタン、入力欄、ダイアログの上では長押しを使わない */
const BLOCKED = "a, button, input, textarea, select, label, summary, [contenteditable], dialog, [data-no-wave]";

/**
 * 背景の水面。ページのどこかを長押しすると、押した場所から波紋が広がり、背景が次のセクションの色に塗り替わる。
 * - 塗り替える色は、背景と同じグラデーション（body::before と同じ CSS）を円で切り抜いて広げる
 * - 輪のきらめきは canvas に描く
 * - 波紋が画面を覆ったら、背景の CSS の変数をその色にして、円を外す（同じ色なので継ぎ目は見えない）
 */
export function Tide() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;
    const html = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // ---- 描く ---------------------------------------------------------------
    const fills = new Map<number, HTMLDivElement>();
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    };

    const fillFor = (ripple: Ripple) => {
      let fill = fills.get(ripple.id);
      if (!fill && ripple.tone) {
        fill = document.createElement("div");
        fill.className = "tide__fill";
        for (const [name, value] of backgroundVars(toneColors(ripple.tone))) fill.style.setProperty(name, value);
        root.insertBefore(fill, canvas);
        fills.set(ripple.id, fill);
      }
      return fill;
    };

    /** 輪：外側の影、鋭い山、その内側に小さくなっていく山と谷 */
    const drawRing = (x: number, y: number, r: number, strength: number) => {
      if (strength <= 0.01 || r <= 0) return;
      const inner = Math.max(0, r - 110);
      const outer = r + 18;
      const gradient = ctx.createRadialGradient(x, y, inner, x, y, outer);
      const stop = (at: number, color: string) => {
        const offset = (r + at - inner) / (outer - inner);
        if (offset >= 0 && offset <= 1) gradient.addColorStop(offset, color);
      };
      const light = (a: number) => `rgba(255, 255, 255, ${(a * strength).toFixed(3)})`;
      const shade = (a: number) => `rgba(28, 36, 96, ${(a * strength).toFixed(3)})`;
      stop(-110, light(0));
      stop(-92, shade(0.03));
      stop(-76, light(0.16));
      stop(-60, shade(0.05));
      stop(-44, light(0.3));
      stop(-28, shade(0.08));
      stop(-12, light(0.42));
      stop(-3, light(0.85));
      stop(4, shade(0.1));
      stop(18, shade(0));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    };

    const tick = (now: number) => {
      frame = 0;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const still = reduceMotion.matches;

      for (const ripple of [...tide.ripples]) {
        if (now < ripple.start) continue;
        const p = still ? 1 : rippleProgress(ripple, now);
        const r = still ? ripple.reach : rippleRadius(ripple, now);
        const fill = fillFor(ripple);
        if (fill) fill.style.clipPath = `circle(${r.toFixed(1)}px at ${ripple.x}px ${ripple.y}px)`;
        if (!still) drawRing(ripple.x, ripple.y, r, ripple.amp * (1 - p) ** 1.3);

        if (p >= 1) {
          if (ripple.tone) {
            // 画面を覆ったら、背景の変数をこの色にしてから、この円と、下にある古い円を外す
            for (const [name, value] of backgroundVars(toneColors(ripple.tone))) html.style.setProperty(name, value);
            settleTone(ripple.tone);
            for (const [id, el] of fills) {
              if (id > ripple.id) continue;
              el.remove();
              fills.delete(id);
            }
          }
          removeRipple(ripple.id);
        }
      }
      if (tide.ripples.length > 0) frame = requestAnimationFrame(tick);
    };
    const play = () => {
      if (!frame && tide.ripples.length > 0) frame = requestAnimationFrame(tick);
    };

    // ---- 長押し -------------------------------------------------------------
    let press: { id: number; x: number; y: number; startX: number; startY: number } | null = null;
    let holding = false;
    let holdTimer = 0;
    let repeatTimer = 0;

    const stop = () => {
      window.clearTimeout(holdTimer);
      window.clearInterval(repeatTimer);
      press = null;
      if (holding) html.classList.remove("is-making-waves");
      holding = false;
    };
    const startHold = () => {
      if (!press) return;
      holding = true;
      html.classList.add("is-making-waves");
      window.getSelection()?.removeAllRanges();
      makeWave(press.x, press.y);
      repeatTimer = window.setInterval(() => press && makeWave(press.x, press.y), REPEAT);
    };
    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
      if (e.target instanceof Element && e.target.closest(BLOCKED)) return;
      stop();
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY };
      holdTimer = window.setTimeout(startHold, HOLD_DELAY);
    };
    const onMove = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      press.x = e.clientX;
      press.y = e.clientY;
      // 波紋が始まる前に動かしたら、文字の選択やスクロールなので長押しにしない
      if (!holding && Math.hypot(e.clientX - press.startX, e.clientY - press.startY) > MOVE_TOLERANCE) stop();
    };
    const onUp = (e: PointerEvent) => {
      if (press && e.pointerId === press.id) stop();
    };
    // タッチの長押しで出るメニューを、波紋の間だけ止める
    const onMenu = (e: Event) => {
      if (press || holding) e.preventDefault();
    };

    resize();
    const offTide = onTideChange(play);
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("blur", stop);
    window.addEventListener("contextmenu", onMenu);

    return () => {
      stop();
      cancelAnimationFrame(frame);
      offTide();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", stop);
      window.removeEventListener("contextmenu", onMenu);
      for (const el of fills.values()) el.remove();
    };
  }, []);

  return (
    <div ref={rootRef} className="tide" aria-hidden="true">
      <canvas ref={canvasRef} className="tide__rings" />
    </div>
  );
}
