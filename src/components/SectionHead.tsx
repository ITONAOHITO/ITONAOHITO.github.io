import type { ReactNode } from "react";

type Props = { no: string; en: string; jp: string; children?: ReactNode };

/** セクションの見出し：英字の大見出しと日本語の小見出し、説明の帯 */
export function SectionHead({ no, en, jp, children }: Props) {
  return (
    <header className="section-head" data-reveal>
      <p className="label">[ {no} ]</p>
      <h2 className="section-head__title">
        <span className="section-head__en display" aria-hidden="true">
          {en}
        </span>
        <span className="section-head__jp">{jp}</span>
      </h2>
      {children && <p className="glass-band">{children}</p>}
    </header>
  );
}
