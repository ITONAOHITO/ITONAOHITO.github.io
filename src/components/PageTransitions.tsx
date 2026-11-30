"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { finishNavigation } from "@/lib/scene/navigation";

const ENTER_MS = 900;

/**
 * ページが切り替わったら、閉じる演出を終えて、新しいページを出す演出に切り替える。
 * （新しいページの出方は CSS の .page と html[data-nav-phase] で決める）
 */
export function PageTransitions() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    // 最初に開いたときと、同じページのまま呼ばれたときは何もしない
    const previous = last.current;
    last.current = pathname;
    if (previous === null || previous === pathname) return;
    const root = document.documentElement;
    root.dataset.navPhase = "entering";
    finishNavigation();
    const timer = window.setTimeout(() => {
      delete root.dataset.navPhase;
      delete root.dataset.nav;
    }, ENTER_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
