"use client";

import { TransitionLink } from "@/components/TransitionLink";
import { useBase } from "@/lib/use-base";
import { withBase } from "@/lib/site";

/** extra：狭い画面では隠す項目 */
const nav = [
  { href: "/#works", label: "Works" },
  { href: "/#designs", label: "Designs" },
  { href: "/#profile", label: "Profile", extra: true },
  { href: "/#skills", label: "Skills", extra: true },
];

/** 左上の名前。今の入口（トップかDX向けか）の先頭へ戻る */
export function SiteBrand({ nameEn, name }: { nameEn: string; name: string }) {
  const base = useBase();
  return (
    <TransitionLink
      href={withBase(base, "/")}
      direction="back"
      className="brand"
      aria-label={`${name} ポートフォリオのトップへ`}
    >
      <span className="brand__mark">{nameEn}</span>
      <span className="brand__sub">portfolio</span>
    </TransitionLink>
  );
}

/** 右上のメニュー。リンク先は今の入口の中のセクション */
export function SiteNav() {
  const base = useBase();
  return (
    <ul className="site-nav">
      {nav.map((item) => (
        <li key={item.href} className={item.extra ? "site-nav__extra" : undefined}>
          <TransitionLink href={withBase(base, item.href)} direction="back">
            <span className="br" aria-hidden="true">
              [
            </span>
            {item.label}
            <span className="br" aria-hidden="true">
              ]
            </span>
          </TransitionLink>
        </li>
      ))}
      <li>
        {/* お問い合わせは、どのページにもあるフッターへ（ページを移らない） */}
        <a href="#contact">
          <span className="br" aria-hidden="true">
            [
          </span>
          Contact
          <span className="br" aria-hidden="true">
            ]
          </span>
        </a>
      </li>
    </ul>
  );
}

/** フッターの「先頭へ戻る」 */
export function BackToTop() {
  const base = useBase();
  return (
    <TransitionLink href={withBase(base, "/#top")} direction="back">
      [ Back to top ]
    </TransitionLink>
  );
}
