"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { projects } from "@/data/projects";
import { zapScreen } from "@/lib/electric/effects";
import { TONE_ORDER } from "@/lib/scene/keyframes";
import { debug, setDebug } from "@/lib/scene/debug";
import { samePath } from "@/lib/scene/navigation";
import { makeWave } from "@/lib/scene/tide";
import { baseOf, withBase } from "@/lib/site";
import { complete, run, type Action, type Line } from "@/lib/terminal";
import { transitionTo } from "./TransitionLink";

type Entry = Line & { id: number };

const PROMPT = "guest@itonaohito:~$";
const BANNER: Line[] = [
  { kind: "accent", text: "itonaohito.github.io — interactive shell" },
  { kind: "dim", text: "help でコマンドの一覧、Tab で補完、↑ ↓ で履歴、Esc で閉じます。" },
];
/** ↑↑↓↓←→←→BA */
const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

let greeted = false;
let nextId = 1;
const withIds = (lines: Line[]): Entry[] => lines.map((line) => ({ ...line, id: nextId++ }));

/** 文字を入力している最中か（そのときはショートカットを使わない） */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** 稲妻と波紋をいっぺんに起こす（隠しコマンド） */
function storm() {
  for (let i = 0; i < 3; i++) zapScreen({ delay: i * 280 });
  TONE_ORDER.slice(0, 4).forEach((tone, i) =>
    window.setTimeout(
      () =>
        makeWave(
          window.innerWidth * (0.15 + Math.random() * 0.7),
          window.innerHeight * (0.2 + Math.random() * 0.6),
          tone,
        ),
      300 + i * 420,
    ),
  );
}

/**
 * ページの中のターミナル。「/」キーか Ctrl（⌘）+ K、または data-terminal-open の付いたボタンで開く。
 * コマンドで、セクションへの移動・事例を開く・波紋・稲妻・開発者モードなどを使える。
 * 「`」キーで開発者モードを切り替え、↑↑↓↓←→←→BA で隠しの演出が起きる。
 */
export function Terminal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const [lines, setLines] = useState<Entry[]>(() => withIds(BANNER));
  const [value, setValue] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  // 新しい行が出たら、一番下まで送る
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [lines]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const open = () => {
      if (!dialog.open) dialog.showModal();
      inputRef.current?.focus();
    };

    let konami = 0;
    const onKey = (e: globalThis.KeyboardEvent) => {
      // ↑↑↓↓←→←→BA
      konami = e.key === KONAMI[konami] ? konami + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (konami === KONAMI.length) {
        konami = 0;
        storm();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.open) dialog.close();
        else open();
        return;
      }
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || dialog.open) return;
      if (e.key === "/") {
        e.preventDefault();
        open();
      } else if (e.key === "`") {
        setDebug(!debug.on);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-terminal-open]")) open();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);

    // 開発者ツールを開いた人へのあいさつ
    if (!greeted) {
      greeted = true;
      console.log(
        "%c ITO NAOHITO %c portfolio ",
        "background:#0c0d12;color:#fff;font:700 13px monospace;padding:4px 6px;border-radius:4px 0 0 4px",
        "background:linear-gradient(90deg,#8ea6ff,#ffbfe0);color:#0c0d12;font:700 13px monospace;padding:4px 6px;border-radius:0 4px 4px 0",
      );
      console.log("コンソールを開いてくれてありがとうございます。ページで「/」を押すと、ターミナルが開きます。");
    }

    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const perform = (action: Action) => {
    const dialog = dialogRef.current;
    switch (action.type) {
      case "goto": {
        // DX向けのページ（/dx/ の下）にいるときは、移る先もその中にする
        const base = baseOf(pathRef.current);
        const href = withBase(base, action.href);
        const url = new URL(href, window.location.href);
        const home = `${base}/`;
        const onHome = samePath(pathRef.current, home);
        if (samePath(url.pathname, home) && onHome) {
          document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
        } else {
          const project = projects.find((p) => url.pathname.includes(`/projects/${p.slug}`));
          transitionTo(router, href, project ? "forward" : "back", project?.shape);
        }
        break;
      }
      case "open":
        window.open(action.href, "_blank", "noopener");
        break;
      case "wave":
        makeWave(window.innerWidth / 2, window.innerHeight / 2, action.tone);
        break;
      case "zap":
        for (let i = 0; i < action.count; i++) zapScreen({ delay: i * 260 });
        break;
      case "debug":
        setDebug(action.on ?? !debug.on);
        break;
      case "clear":
        setLines([]);
        break;
      case "exit":
        dialog?.close();
        break;
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input = value;
    setValue("");
    const trimmed = input.trim();
    if (trimmed && history.current[history.current.length - 1] !== trimmed) history.current.push(trimmed);
    cursor.current = history.current.length;
    const res = run(input, history.current);
    const clears = res.actions.some((a) => a.type === "clear");
    setLines((prev) => (clears ? [] : [...prev, ...withIds([{ kind: "in", text: input }, ...res.lines])]));
    res.actions.forEach(perform);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const { value: next, options } = complete(value);
      setValue(next);
      if (options.length > 1) setLines((prev) => [...prev, ...withIds([{ kind: "dim", text: options.join("   ") }])]);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const list = history.current;
      cursor.current = Math.min(list.length, Math.max(0, cursor.current + (e.key === "ArrowUp" ? -1 : 1)));
      setValue(list[cursor.current] ?? "");
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="terminal"
      aria-labelledby="terminal-title"
      onClick={(e) => {
        // 窓の外（背景）を押したら閉じる
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="terminal__window">
        <header className="terminal__bar">
          <span className="terminal__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <h2 id="terminal-title" className="terminal__title">
            guest@itonaohito: ~
          </h2>
          <button type="button" className="terminal__close" onClick={() => dialogRef.current?.close()}>
            閉じる
          </button>
        </header>
        <div ref={logRef} className="terminal__log" onClick={() => inputRef.current?.focus()}>
          <ol aria-live="polite">
            {lines.map((line) => (
              <li key={line.id} className={`terminal__line terminal__line--${line.kind}`}>
                {line.kind === "in" && <span className="terminal__ps1">{PROMPT} </span>}
                {line.text}
              </li>
            ))}
          </ol>
          <form className="terminal__prompt" onSubmit={submit}>
            <label htmlFor="terminal-input" className="terminal__ps1">
              {PROMPT}
            </label>
            <input
              ref={inputRef}
              id="terminal-input"
              className="terminal__input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              aria-describedby="terminal-title"
            />
          </form>
        </div>
      </div>
    </dialog>
  );
}
