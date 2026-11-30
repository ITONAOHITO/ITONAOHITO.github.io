"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import type { ShapeName } from "@/lib/scene/keyframes";
import { samePath, startLeaving } from "@/lib/scene/navigation";

/** 今のページが消えるまでの時間（CSSの page-out と合わせる） */
const EXIT_MS = 380;

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** forward：奥へ進む（詳細を開く）、back：手前へ戻る */
  direction?: "forward" | "back";
  /** 移った先のページで3Dがなる形 */
  shape?: ShapeName;
};

type Router = ReturnType<typeof useRouter>;

/**
 * 今のページを消してから、href のページへ移る。背景の3Dは、次のページの形へ先に動き始める。
 * 動きを減らす設定のときは、すぐに移る。
 */
export function transitionTo(
  router: Router,
  href: string,
  direction: "forward" | "back" = "forward",
  shape?: ShapeName,
) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    router.push(href);
    return;
  }
  const root = document.documentElement;
  root.dataset.nav = direction;
  root.dataset.navPhase = "leaving";
  startLeaving(shape ?? null);
  window.setTimeout(() => router.push(href), EXIT_MS);
}

/**
 * ページを移るときに、今のページを消してから移るリンク。背景の3Dは消さずに、次のページの形へそのまま動いていく。
 * 同じページ内の移動（#だけ違う）や、新しいタブで開く操作は、普通のリンクと同じ。
 */
export function TransitionLink({ href, direction = "forward", shape, onClick, ...rest }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = new URL(href, window.location.href);
    if (target.origin !== window.location.origin || samePath(target.pathname, pathname)) return;

    e.preventDefault();
    transitionTo(router, href, direction, shape);
  };

  return <Link href={href} onClick={handleClick} {...rest} />;
}
