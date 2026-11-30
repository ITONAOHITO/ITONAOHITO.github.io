// ページの中のターミナル（「/」キーで開く）のコマンド。入力を受け取り、表示する行と、ページで起こすこと（移動・波紋など）を返す。
// 画面には触らない純粋な処理なので、テストで確かめられる。

import { designs } from "@/data/designs";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { SHAPES, TONE_LABELS, TONE_ORDER, type ToneName } from "@/lib/scene/keyframes";

export type Line = { kind: "in" | "out" | "err" | "accent" | "dim"; text: string };

export type Action =
  | { type: "goto"; href: string }
  | { type: "open"; href: string }
  | { type: "wave"; tone?: ToneName }
  | { type: "zap"; count: number }
  | { type: "debug"; on?: boolean }
  | { type: "clear" }
  | { type: "exit" };

export type Result = { lines: Line[]; actions: Action[] };

const SECTIONS = ["top", "works", "designs", "profile", "approach", "skills", "contact"] as const;

/** help に出すコマンド */
export const COMMANDS = [
  { name: "help", usage: "help", about: "コマンドの一覧" },
  { name: "whoami", usage: "whoami", about: "自己紹介" },
  { name: "ls", usage: "ls [works|designs]", about: "セクション・事例・デザインの一覧" },
  { name: "cd", usage: "cd <section>", about: "セクションへ移動" },
  { name: "open", usage: "open <case>", about: "開発の事例を開く（番号か名前）" },
  { name: "cat", usage: "cat about", about: "プロフィールの文章" },
  { name: "skills", usage: "skills", about: "スキルの一覧" },
  { name: "stack", usage: "stack", about: "このサイトの作り" },
  { name: "wave", usage: "wave [color]", about: "波紋を起こして、背景の色を変える" },
  { name: "zap", usage: "zap [1-5]", about: "稲妻を落とす" },
  { name: "debug", usage: "debug [on|off]", about: "開発者モード（3Dの骨組みと、動きの数字）" },
  { name: "contact", usage: "contact", about: "お問い合わせへ" },
  { name: "github", usage: "github", about: "GitHub を開く" },
  { name: "history", usage: "history", about: "入力の履歴" },
  { name: "clear", usage: "clear", about: "画面を消す" },
  { name: "exit", usage: "exit", about: "ターミナルを閉じる（Esc でも閉じます）" },
] as const;

const out = (...texts: string[]): Line[] => texts.map((text) => ({ kind: "out", text }));
const err = (text: string): Line => ({ kind: "err", text });
const accent = (text: string): Line => ({ kind: "accent", text });
const dim = (text: string): Line => ({ kind: "dim", text });
const result = (lines: Line[], ...actions: Action[]): Result => ({ lines, actions });

/** 色の名前（lavender など、またはセクションの名前）から色を探す */
export function findTone(word: string): ToneName | undefined {
  const w = word.toLowerCase();
  return TONE_ORDER.find((tone) => tone === w || TONE_LABELS[tone].toLowerCase() === w);
}

/** 番号（1 や 01）、名前、名前の先頭から事例を探す */
function findProject(word: string) {
  const w = word.toLowerCase();
  if (/^\d+$/.test(w)) return projects.find((p) => p.no === Number(w));
  return projects.find((p) => p.slug === w) ?? projects.find((p) => p.slug.startsWith(w));
}

const pad = (n: number) => String(n).padStart(2, "0");
const toneList = () => TONE_ORDER.map((tone) => TONE_LABELS[tone].toLowerCase()).join(" / ");

/** 1行の入力を実行する。history は、これまでに入力した行（新しいものが後ろ） */
export function run(input: string, history: readonly string[] = []): Result {
  const line = input.trim();
  if (!line) return result([]);
  const [command, ...args] = line.split(/\s+/);
  const arg = args[0]?.toLowerCase() ?? "";

  switch (command.toLowerCase()) {
    case "help":
    case "?":
      return result([
        ...COMMANDS.map((c) => ({ kind: "out" as const, text: `${c.usage.padEnd(18)} ${c.about}` })),
        dim("Tab で補完、↑ ↓ で履歴。ほかにも隠しコマンドがあります。"),
      ]);

    case "whoami":
      return result([accent(`${profile.nameEn}（${profile.name}）`), ...out(profile.title, profile.lead)]);

    case "ls":
      if (!arg || arg === "~" || arg === "/") {
        return result(
          out(
            `works/     開発の事例（${projects.length}件）`,
            `designs/   デザインの作品（${designs.length}件）`,
            "profile    プロフィール",
            "approach   開発の進め方",
            "skills     スキル",
            "contact    お問い合わせ",
          ),
        );
      }
      if (arg.startsWith("works") || arg.startsWith("projects")) {
        return result([
          ...projects.map((p) => ({ kind: "out" as const, text: `${pad(p.no)}  ${p.slug.padEnd(22)} ${p.title}` })),
          dim("open <番号か名前> で開きます"),
        ]);
      }
      if (arg.startsWith("designs")) {
        return result(designs.map((d, i) => ({ kind: "out", text: `D${pad(i + 1)} ${d.slug.padEnd(20)} ${d.title}` })));
      }
      return result([err(`ls: ${args[0]}: そのような場所はありません`)]);

    case "cd": {
      if (!arg || ["~", "/", "..", "top"].includes(arg)) {
        return result([dim("→ #top")], { type: "goto", href: "/#top" }, { type: "exit" });
      }
      const section = SECTIONS.find((s) => s === arg.replace(/\/$/, ""));
      if (!section) return result([err(`cd: ${args[0]}: そのようなセクションはありません（ls で一覧）`)]);
      return result([dim(`→ #${section}`)], { type: "goto", href: `/#${section}` }, { type: "exit" });
    }

    case "open": {
      if (!arg) return result([err("open: 事例の番号か名前を指定してください（ls works で一覧）")]);
      const project = findProject(arg);
      if (project) {
        return result(
          [dim(`→ /projects/${project.slug}/`)],
          { type: "goto", href: `/projects/${project.slug}/` },
          { type: "exit" },
        );
      }
      if (designs.some((d) => d.slug === arg)) {
        return result([dim("デザインは、ギャラリーのカードから開けます → #designs")], {
          type: "goto",
          href: "/#designs",
        });
      }
      return result([err(`open: ${args[0]}: 見つかりません（ls works で一覧）`)]);
    }

    case "cat":
      if (arg === "about" || arg === "about.txt" || arg === "profile") return result(out(...profile.about));
      return result([err(`cat: ${args[0] ?? ""}: そのようなファイルはありません（cat about）`)]);

    case "skills":
      return result(
        profile.skills.flatMap((group) => [accent(`# ${group.category}`), ...out(`  ${group.items.join(" · ")}`)]),
      );

    case "stack":
      return result(
        out(
          "Next.js 16（App Router・静的に書き出し）/ React 19 / TypeScript",
          `three.js：${SHAPES.length}種類の形をすべてシェーダーの式で作り、重みで混ぜて変形させています`,
          "波紋：背景と同じグラデーションを円で切り抜いて広げ、輪のきらめきは canvas に描いています",
          "稲妻：中点変位法で作ったギザギザの線を SVG で描き、Web Animations API で動かしています",
          "公開：GitHub Pages（GitHub Actions でビルド）",
        ),
      );

    case "wave": {
      if (!arg) return result([accent("~ ~ ~")], { type: "wave" });
      const tone = findTone(arg);
      if (!tone) return result([err(`wave: ${args[0]}: その色はありません（${toneList()}）`)]);
      return result([accent(`~ ~ ~ ${TONE_LABELS[tone]}`)], { type: "wave", tone });
    }

    case "zap":
    case "thunder": {
      const count = Math.min(5, Math.max(1, Number.parseInt(arg, 10) || 1));
      return result([accent("⚡".repeat(count))], { type: "zap", count });
    }

    case "debug":
      if (arg === "on") return result([dim("debug: on")], { type: "debug", on: true });
      if (arg === "off") return result([dim("debug: off")], { type: "debug", on: false });
      return result([dim("debug: 切り替えました")], { type: "debug" });

    case "contact":
    case "hire":
      return result([dim("→ #contact")], { type: "goto", href: "/#contact" }, { type: "exit" });

    case "github":
      return result([dim(`→ ${profile.github}`)], { type: "open", href: profile.github });

    case "history":
      return result(history.map((h, i) => ({ kind: "out", text: `${String(i + 1).padStart(4)}  ${h}` })));

    case "clear":
    case "cls":
      return result([], { type: "clear" });

    case "exit":
    case "quit":
    case "q":
    case ":q":
      return result([], { type: "exit" });

    // ---- 隠しコマンド --------------------------------------------------------
    case "sudo":
      return result(
        [
          dim("[sudo] password for guest: ********"),
          err("guest は sudoers ファイルにありません。この件は報告されます……"),
          accent("……お問い合わせフォームへ。ご連絡をお待ちしています。"),
        ],
        { type: "goto", href: "/#contact" },
      );
    case "rm":
      return result([err("rm: このサイトは静的なファイルなので、消せるものはありません 🙂")]);
    case "vim":
    case "vi":
    case "emacs":
    case "nano":
      return result([dim(`${command}: エディタを開く代わりに、:q を入力したことにしておきます。`)]);
    case "echo":
      return result(out(line.slice(command.length).trim()));
    case "date":
      return result(out(new Date().toLocaleString("ja-JP")));
    case "hello":
    case "hi":
    case "こんにちは":
      return result(out("こんにちは！ help で、できることを見られます。"));
    case "ping":
      return result(out("pong"));
    case "coffee":
      return result(out("  ( (", "   ) )", " ........", " |      |]", " \\      /", "  `----'", "休憩も大事です。"));

    default:
      return result([err(`command not found: ${command}（help で一覧）`)]);
  }
}

/** Tab で補完する候補。value は補完したあとの入力、options は候補が複数あるときの一覧 */
export function complete(input: string): { value: string; options: string[] } {
  const parts = input.replace(/^\s+/, "").split(/\s+/);
  const candidates = (words: readonly string[], typed: string) =>
    words.filter((w) => w.startsWith(typed.toLowerCase()));
  let words: readonly string[];
  let prefix = "";
  let typed: string;
  if (parts.length <= 1) {
    words = COMMANDS.map((c) => c.name);
    typed = parts[0] ?? "";
  } else {
    const command = parts[0].toLowerCase();
    typed = parts[parts.length - 1];
    prefix = parts.slice(0, -1).join(" ") + " ";
    words =
      command === "cd"
        ? SECTIONS
        : command === "open"
          ? projects.map((p) => p.slug)
          : command === "ls"
            ? ["works", "designs"]
            : command === "wave"
              ? TONE_ORDER.map((tone) => TONE_LABELS[tone].toLowerCase())
              : command === "debug"
                ? ["on", "off"]
                : command === "cat"
                  ? ["about"]
                  : [];
  }
  const found = candidates(words, typed);
  if (found.length === 0) return { value: input, options: [] };
  if (found.length === 1) return { value: `${prefix}${found[0]} `, options: [] };
  // 候補に共通する先頭まで補う
  let common = found[0];
  for (const word of found) while (!word.startsWith(common)) common = common.slice(0, -1);
  return { value: `${prefix}${common.length > typed.length ? common : typed}`, options: found };
}
