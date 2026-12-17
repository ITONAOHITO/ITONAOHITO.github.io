import {
  AppWindow,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardCheck,
  Monitor,
  Network,
  PenTool,
  Phone,
  Rocket,
  Scale,
  Server,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
  UserRound,
  Users,
  Workflow,
  type IconNode,
} from "lucide";
import { createElement } from "react";
import {
  siApple,
  siClaude,
  siFigma,
  siFirebase,
  siGithub,
  siGithubactions,
  siGmail,
  siGoogle,
  siGoogleanalytics,
  siGoogleappsscript,
  siGooglecalendar,
  siGooglecloud,
  siGooglegemini,
  siGooglesheets,
  siGoogletagmanager,
  siHtml5,
  siJavascript,
  siMeta,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siReact,
  siReacthookform,
  siTailwindcss,
  siTiktok,
  siTypescript,
  siVitest,
  siWordpress,
  siZod,
  type SimpleIcon,
} from "simple-icons";

// アイコンは2種類：技術の名前にはその技術のロゴ（Simple Icons）、考え方や役割には線のアイコン（Lucide）。
// どちらも形のデータだけを使い、ビルドのときにSVGとしてHTMLに書き出すので、ブラウザで読み込むJavaScriptは増えない。

/** 考え方や役割のアイコン */
const CONCEPTS = {
  career: Briefcase,
  launch: Rocket,
  sites: AppWindow,
  team: Users,
  spec: ClipboardCheck,
  security: ShieldCheck,
  design: PenTool,
  ai: Sparkles,
  network: Network,
  frontend: Monitor,
  backend: Server,
  automation: Workflow,
  quality: BadgeCheck,
  calendar: CalendarDays,
  role: UserRound,
  industry: Building2,
  call: Phone,
  terminal: SquareTerminal,
  compare: Scale,
} satisfies Record<string, IconNode>;

export type Concept = keyof typeof CONCEPTS;

/**
 * 技術の名前（「Next.js（App Router）」のような書き方でもよい）から、ロゴを選ぶ規則。上から順に調べる。
 * 英字の語は前後が英字でないときだけ一致させる（「GAS」が別の語の一部に一致しないように）。
 */
const TECH_RULES: [string[], SimpleIcon][] = [
  [["next.js"], siNextdotjs],
  [["react hook form"], siReacthookform],
  [["react"], siReact],
  [["typescript"], siTypescript],
  [["tailwind"], siTailwindcss],
  [["zod"], siZod],
  [["html"], siHtml5],
  [["javascript"], siJavascript],
  [["firebase", "firestore"], siFirebase],
  [["vertex", "gemini"], siGooglegemini],
  [["gcp", "google cloud", "cloud run", "cloud storage", "secret manager"], siGooglecloud],
  [["node.js"], siNodedotjs],
  [["wordpress", "contact form 7"], siWordpress],
  [["php"], siPhp],
  [["apps script", "clasp", "gas"], siGoogleappsscript],
  [["gmail"], siGmail],
  [["calendar"], siGooglecalendar],
  [["sheets"], siGooglesheets],
  [["admin sdk", "workspace"], siGoogle],
  [["claude"], siClaude],
  [["vitest"], siVitest],
  [["github actions"], siGithubactions],
  [["github"], siGithub],
  [["figma"], siFigma],
  [["ga4", "google analytics"], siGoogleanalytics],
  [["gtm", "tag manager"], siGoogletagmanager],
  [["meta"], siMeta],
  [["tiktok"], siTiktok],
  [["macos"], siApple],
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const COMPILED = TECH_RULES.map(
  ([keys, icon]) => [new RegExp(keys.map((k) => `(^|[^a-z])${escape(k)}([^a-z]|$)`).join("|"), "i"), icon] as const,
);

/** 技術の名前に合うロゴ。合うものがなければ null */
export function techIcon(label: string): SimpleIcon | null {
  return COMPILED.find(([pattern]) => pattern.test(label))?.[1] ?? null;
}

/** ブランドの色が明るすぎて白い地で見えにくいときは、少し暗くする */
export function readableColor(hex: string): string {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (luminance < 0.55) return `#${hex}`;
  const k = 0.55 / luminance;
  const toHex = (v: number) =>
    Math.round(v * k * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

type Props = { name: string; size?: number; className?: string };

/** name が考え方のキーなら線のアイコン、技術の名前ならそのロゴ。どちらでもなければ何も出さない */
export function Icon({ name, size = 18, className }: Props) {
  if (name in CONCEPTS) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={className}
      >
        {CONCEPTS[name as Concept].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
      </svg>
    );
  }
  const brand = techIcon(name);
  // ロゴが用意されていない技術は、内容を表す線のアイコンで代える
  if (!brand)
    return /(^|[^a-z])codex([^a-z]|$)/i.test(name) ? <Icon name="terminal" size={size} className={className} /> : null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={readableColor(brand.hex)}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={brand.path} />
    </svg>
  );
}
