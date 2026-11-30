"use client";

/* eslint-disable @next/next/no-img-element -- 静的に書き出すサイトで、画像はすでに WebP にして大きさもそろえてあるため */

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { designs, type Design, type DesignShot } from "@/data/designs";
import { projects } from "@/data/projects";
import { asset } from "@/lib/asset";
import { TransitionLink } from "./TransitionLink";

const pad = (n: number) => String(n).padStart(2, "0");

/** カードに使う画面（スマホの画面があればそれ、なければ最初の画面） */
const cardShot = (design: Design) => design.shots.find((s) => s.device === "sp") ?? design.shots[0];

/**
 * サイトのデザインの一覧。カードにマウスを乗せると画面がゆっくりスクロールし、押すとページ全体を見られる。
 * 全体の表示は <dialog> で開く（Esc や背景のクリックで閉じる）。
 */
export function DesignGallery() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  // カードを押したら、その場で dialog を開き、後ろのページはスクロールしないようにする。
  // 閉じたとき（Esc・閉じるボタン・背景のクリック）の後始末は、開くたびにその dialog へ1回だけ登録する
  const open = (i: number, opener: HTMLButtonElement) => {
    openerRef.current = opener;
    setIndex(i);
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    const root = document.documentElement;
    dialog.addEventListener(
      "close",
      () => {
        root.classList.remove("is-viewing");
        setIndex(null);
        openerRef.current?.focus();
      },
      { once: true },
    );
    dialog.showModal();
    root.classList.add("is-viewing");
  };

  // ページを移るなどで一覧がなくなるときは、スクロールの禁止を必ず外す
  useEffect(() => () => document.documentElement.classList.remove("is-viewing"), []);

  const close = () => dialogRef.current?.close();

  // 背景（パネルの外側）をクリックしたら閉じる
  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) close();
  };

  const design = index === null ? null : designs[index];

  return (
    <>
      <ol className="design-grid">
        {designs.map((item, i) => {
          const shot = cardShot(item);
          return (
            <li key={item.slug} className="design-card" data-reveal>
              <button
                type="button"
                className="design-card__open"
                aria-haspopup="dialog"
                onClick={(e) => open(i, e.currentTarget)}
              >
                <span className="design-card__phone" aria-hidden="true">
                  <span className="design-card__screen">
                    <img
                      src={asset(shot.preview.src)}
                      width={shot.width}
                      height={shot.preview.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                </span>
                <span className="design-card__body">
                  <span className="label">
                    [ D{pad(i + 1)} ] {item.kind}
                  </span>
                  <span className="design-card__title">{item.title}</span>
                  <span className="design-card__en">{item.titleEn}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <dialog ref={dialogRef} className="design-viewer" aria-labelledby="design-viewer-title" onClick={onDialogClick}>
        {design && index !== null && (
          <Viewer
            key={design.slug}
            design={design}
            no={index + 1}
            onClose={close}
            onMove={(step) => setIndex((index + step + designs.length) % designs.length)}
          />
        )}
      </dialog>
    </>
  );
}

type ViewerProps = { design: Design; no: number; onClose: () => void; onMove: (step: number) => void };

function Viewer({ design, no, onClose, onMove }: ViewerProps) {
  const [shotId, setShotId] = useState(design.shots[0]?.id);
  const shot = design.shots.find((s) => s.id === shotId) ?? design.shots[0];

  return (
    <div className="design-viewer__panel glass">
      <header className="design-viewer__head">
        <p className="label">
          [ D{pad(no)} / {pad(designs.length)} ] {design.kind}
        </p>
        <div className="design-viewer__actions">
          <button type="button" className="pill pill--small" onClick={() => onMove(-1)} aria-label="前のデザイン">
            ←
          </button>
          <button type="button" className="pill pill--small" onClick={() => onMove(1)} aria-label="次のデザイン">
            →
          </button>
          <button type="button" className="pill pill--small" onClick={onClose}>
            閉じる
          </button>
        </div>
      </header>

      <div className="design-viewer__body">
        <div className="design-viewer__stage">{shot && <ShotFrame shot={shot} title={design.title} />}</div>

        <div className="design-viewer__info">
          <p className="design-viewer__en display">{design.titleEn}</p>
          <h3 id="design-viewer-title" className="design-viewer__title">
            {design.title}
          </h3>
          {design.shots.length > 1 && (
            <div className="design-viewer__tabs" role="group" aria-label="表示する画面">
              {design.shots.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="chip-button"
                  aria-pressed={s.id === shot?.id}
                  onClick={() => setShotId(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          <p className="design-viewer__summary">{design.summary}</p>
          <ul className="design-viewer__points">
            {design.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <dl className="design-viewer__facts">
            <div>
              <dt className="label">Role</dt>
              <dd>{design.role}</dd>
            </div>
            <div>
              <dt className="label">Tools</dt>
              <dd>{design.tools.join(" / ")}</dd>
            </div>
          </dl>
          {design.caseSlug && (
            <TransitionLink
              href={`/projects/${design.caseSlug}/`}
              className="pill"
              shape={projects.find((p) => p.slug === design.caseSlug)?.shape}
              onClick={onClose}
            >
              開発の事例を見る →
            </TransitionLink>
          )}
        </div>
      </div>
    </div>
  );
}

/** スマホはスマホの枠、PC はブラウザの枠に入れて、長いページは枠の中でスクロールする。抜粋（board）は枠なし */
function ShotFrame({ shot, title }: { shot: DesignShot; title: string }) {
  return (
    <figure
      className={`shot shot--${shot.device}`}
      style={{ "--shot-w": shot.width, "--shot-h": shot.height } as React.CSSProperties}
    >
      {shot.device === "pc" && (
        <span className="shot__bar" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      <div className="shot__screen" tabIndex={0} aria-label={`${title}（${shot.label}）の画面。スクロールできます`}>
        {shot.chunks.map((chunk, i) => (
          <img
            key={chunk.src}
            src={asset(chunk.src)}
            width={shot.width}
            height={chunk.height}
            alt={i === 0 ? `${title}のデザイン（${shot.label}）` : ""}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
          />
        ))}
      </div>
    </figure>
  );
}
