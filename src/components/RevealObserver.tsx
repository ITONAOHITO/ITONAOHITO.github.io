"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { charge, flicker, prefersReducedMotion, scramble, strikeText } from "@/lib/electric/effects";

/** 同時に画面に入った要素は、この間隔（ms）で順に出す */
const STAGGER = 110;
const MAX_STAGGER = 5;

/**
 * 画面に入った要素に電気を走らせて出す。
 * - セクションの見出し：英字の大見出しに稲妻が走り、番号は記号から戻り、日本語は明滅して点く。説明の帯にも電気が走る
 * - data-reveal="strike"：中の行ごとに稲妻を走らせる
 * - そのほかの data-reveal：縦の小さな稲妻が左から右へ走り、その後ろから現れる
 * 最初から画面に見えている要素は隠さない（読み込み直後にちらつかないように）。
 * トップページの大きな見出し（data-strike-on-load）は、読み込みの表示が終わったときに稲妻を走らせる。
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    // ---- 最初の画面の大きな見出し ---------------------------------------------
    const onLoad = (wait: number) => {
      document.querySelectorAll<HTMLElement>("[data-strike-on-load]").forEach((el, i) => {
        strikeText(el, { delay: wait + i * 170, travel: 230 });
      });
      document.querySelectorAll<HTMLElement>("[data-scramble-on-load]").forEach((el) => scramble(el, { delay: wait }));
    };
    let loadObserver: MutationObserver | null = null;
    if (root.classList.contains("is-loading")) {
      // 読み込みの表示（Loader）が終わって is-loading が外れたら、表示が上へ抜けていくのを待ってから走らせる。
      // 待つ間も文字は隠したまま（strikeText の最初の状態が、待ち時間の間から効く）
      loadObserver = new MutationObserver(() => {
        if (root.classList.contains("is-loading")) return;
        loadObserver?.disconnect();
        onLoad(620);
      });
      loadObserver.observe(root, { attributes: true, attributeFilter: ["class"] });
    } else {
      onLoad(250);
    }

    // ---- スクロールで画面に入る要素 --------------------------------------------
    const reveal = (el: HTMLElement, delay: number) => {
      if (el.classList.contains("section-head")) {
        const label = el.querySelector<HTMLElement>(":scope > .label");
        const en = el.querySelector<HTMLElement>(".section-head__en");
        const jp = el.querySelector<HTMLElement>(".section-head__jp");
        const band = el.querySelector<HTMLElement>(".glass-band");
        if (label) {
          flicker(label, { delay });
          later(() => scramble(label), delay);
        }
        if (en) strikeText(en, { delay: delay + 80 });
        if (jp) flicker(jp, { delay: delay + 360 });
        if (band) charge(band, { delay: delay + 420 });
        return;
      }
      if (el.dataset.reveal === "strike") {
        const lines = el.children.length > 0 ? [...el.children] : [el];
        lines.forEach((line, i) => strikeText(line as HTMLElement, { delay: delay + i * 170 }));
        return;
      }
      if (el.classList.contains("label")) {
        flicker(el, { delay });
        later(() => scramble(el), delay);
        return;
      }
      charge(el, { delay });
    };

    let pending = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    pending.forEach((el) => el.classList.add("is-pending"));

    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.9;
      let n = 0;
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top > line) return true;
        el.classList.remove("is-pending");
        reveal(el, Math.min(n++, MAX_STAGGER) * STAGGER);
        return false;
      });
      if (pending.length === 0) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    check();

    return () => {
      cancelAnimationFrame(frame);
      loadObserver?.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("scroll", onScroll);
      pending.forEach((el) => el.classList.remove("is-pending"));
    };
  }, [pathname]);

  return null;
}
