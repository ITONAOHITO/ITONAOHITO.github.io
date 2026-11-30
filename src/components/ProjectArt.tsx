import type { ReactNode } from "react";

// 実績カードのイラスト。実際の画面は載せられないので、事例ごとの仕組みを図にしたオリジナルの絵を描く。

const W = "rgba(255,255,255,0.92)";
const W2 = "rgba(255,255,255,0.55)";
const W3 = "rgba(255,255,255,0.16)";

type Palette = readonly [string, string];

function Frame({ id, colors, children }: { id: string; colors: Palette; children: ReactNode }) {
  return (
    <svg viewBox="0 0 400 300" className="art" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.82" cy="0.12" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#fff" strokeOpacity="0.07" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-bg)`} />
      <rect width="400" height="300" fill={`url(#${id}-grid)`} />
      <rect width="400" height="300" fill={`url(#${id}-glow)`} />
      {children}
    </svg>
  );
}

/** AI適職診断：設問の画面と、結果のレーダーチャート */
function Diagnosis() {
  const options = [134, 160, 186, 212];
  return (
    <Frame id="art-ai" colors={["#1c1f4f", "#6c5cf5"]}>
      <rect x="40" y="50" width="190" height="200" rx="14" fill={W3} stroke={W2} />
      <rect x="58" y="70" width="154" height="6" rx="3" fill={W3} />
      <rect x="58" y="70" width="96" height="6" rx="3" fill={W} />
      <rect x="58" y="92" width="140" height="10" rx="5" fill={W} />
      <rect x="58" y="108" width="100" height="10" rx="5" fill={W2} />
      {options.map((y, i) => (
        <g key={y}>
          <rect x="58" y={y} width="154" height="20" rx="10" fill={i === 1 ? W : "none"} stroke={W2} />
          <circle cx="70" cy={y + 10} r="4" fill={i === 1 ? "#6c5cf5" : W2} />
          <rect x="82" y={y + 7} width={[70, 90, 60, 80][i]} height="6" rx="3" fill={i === 1 ? "#6c5cf5" : W2} />
        </g>
      ))}
      <polygon points="310,68 363.7,99 363.7,161 310,192 256.3,161 256.3,99" fill="none" stroke={W3} strokeWidth="1.5" />
      <polygon points="310,89 345.5,109.5 345.5,150.5 310,171 274.5,150.5 274.5,109.5" fill="none" stroke={W3} strokeWidth="1.5" />
      <polygon points="310,109 328.2,119.5 328.2,140.5 310,151 291.8,140.5 291.8,119.5" fill="none" stroke={W3} strokeWidth="1.5" />
      <polygon points="310,74 342,111 353,155 310,158 272,152 264,104" fill={W} fillOpacity="0.3" stroke={W} strokeWidth="2" />
      <rect x="258" y="212" width="104" height="38" rx="8" fill={W3} stroke={W2} />
      <rect x="270" y="223" width="64" height="6" rx="3" fill={W} />
      <rect x="270" y="235" width="44" height="5" rx="2.5" fill={W2} />
    </Frame>
  );
}

/** 履歴書アプリ：入力のステップ、履歴書の用紙、AIの下書きとPDF */
function Resume() {
  const rows = [118, 136, 154, 172, 190, 208, 226];
  return (
    <Frame id="art-resume" colors={["#1d2342", "#7b8cff"]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <circle cx={46} cy={70 + i * 40} r="9" fill={i < 3 ? W : "none"} stroke={W} strokeWidth="1.5" />
          {i < 4 && <path d={`M46 ${79 + i * 40}V${101 + i * 40}`} stroke={W2} strokeWidth="1.5" />}
          <rect x="62" y={66 + i * 40} width={[44, 36, 50, 30, 40][i]} height="7" rx="3.5" fill={i < 3 ? W : W2} />
        </g>
      ))}
      <rect x="130" y="40" width="160" height="220" rx="8" fill={W} fillOpacity="0.92" />
      <rect x="146" y="56" width="70" height="9" rx="4.5" fill="#1d2342" fillOpacity="0.75" />
      <rect x="236" y="56" width="40" height="52" rx="3" fill="none" stroke="#1d2342" strokeOpacity="0.5" strokeDasharray="3 3" />
      <rect x="146" y="74" width="80" height="6" rx="3" fill="#1d2342" fillOpacity="0.35" />
      <rect x="146" y="88" width="64" height="6" rx="3" fill="#1d2342" fillOpacity="0.35" />
      {rows.map((y) => (
        <path key={y} d={`M146 ${y}H274`} stroke="#1d2342" strokeOpacity="0.18" />
      ))}
      <path d="M180 112V232" stroke="#1d2342" strokeOpacity="0.18" />
      {rows.slice(0, 6).map((y, i) => (
        <rect key={y} x="186" y={y + 6} width={[60, 72, 48, 66, 54, 40][i]} height="5" rx="2.5" fill="#1d2342" fillOpacity="0.4" />
      ))}
      <rect x="306" y="66" width="70" height="86" rx="12" fill={W3} stroke={W2} />
      <path d="M341 84l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill={W} />
      <rect x="318" y="126" width="46" height="6" rx="3" fill={W} />
      <rect x="318" y="138" width="34" height="5" rx="2.5" fill={W2} />
      <rect x="306" y="170" width="70" height="56" rx="12" fill={W} />
      <text x="341" y="204" textAnchor="middle" fontFamily="sans-serif" fontSize="18" fontWeight="700" fill="#1d2342">
        PDF
      </text>
      <path d="M290 150h12M290 198h12" stroke={W2} strokeWidth="1.5" strokeDasharray="3 3" />
    </Frame>
  );
}

/** フォームの中継：フォーム → 鍵付きの中継 → 表 */
function Relay() {
  return (
    <Frame id="art-relay" colors={["#0e2a3d", "#2f7fe8"]}>
      <rect x="34" y="70" width="98" height="160" rx="12" fill={W3} stroke={W2} />
      {[92, 118, 144].map((y) => (
        <rect key={y} x="49" y={y} width="68" height="14" rx="4" fill="none" stroke={W2} />
      ))}
      <rect x="49" y="186" width="68" height="22" rx="11" fill={W} />
      <path d="M134 150H150" stroke={W} strokeWidth="2" strokeDasharray="4 4" />
      <polygon points="150,145 157,150 150,155" fill={W} />
      <circle cx="200" cy="150" r="44" fill={W3} stroke={W} strokeWidth="1.5" />
      <circle cx="200" cy="150" r="58" fill="none" stroke={W3} strokeDasharray="3 6" />
      <path d="M191 148v-8a9 9 0 0 1 18 0v8" fill="none" stroke={W} strokeWidth="3" />
      <rect x="184" y="146" width="32" height="24" rx="5" fill={W} />
      <circle cx="200" cy="156" r="3" fill="#1d5fb8" />
      <rect x="168" y="214" width="64" height="10" rx="5" fill={W2} />
      <path d="M246 150H262" stroke={W} strokeWidth="2" strokeDasharray="4 4" />
      <polygon points="262,145 269,150 262,155" fill={W} />
      <rect x="270" y="70" width="98" height="160" rx="12" fill={W3} stroke={W2} />
      <rect x="270" y="70" width="98" height="22" rx="12" fill={W2} />
      {[112, 132, 152, 172, 192, 212].map((y) => (
        <path key={y} d={`M270 ${y}H368`} stroke={W3} />
      ))}
      <path d="M303 92V230M336 92V230" stroke={W3} />
      {[100, 120, 140].map((y, i) => (
        <rect key={y} x="278" y={y} width={[18, 22, 14][i]} height="6" rx="3" fill={W} />
      ))}
    </Frame>
  );
}

/** 送客の振り分け：1つの応募を、条件と比率で3つの送客先へ */
function Routing() {
  const targets = [
    { y: 64, w: 34 },
    { y: 134, w: 22 },
    { y: 204, w: 14 },
  ];
  return (
    <Frame id="art-route" colors={["#2a1238", "#c4579e"]}>
      <circle cx="62" cy="150" r="30" fill="none" stroke={W3} strokeWidth="1.5" />
      <circle cx="62" cy="150" r="17" fill={W} />
      <path d="M80 150C170 150 196 80 298 80" fill="none" stroke={W2} strokeWidth="2" />
      <path d="M80 150H298" fill="none" stroke={W2} strokeWidth="2" />
      <path d="M80 150C170 150 196 220 298 220" fill="none" stroke={W2} strokeWidth="2" />
      <circle cx="186" cy="104" r="5" fill={W} />
      <circle cx="210" cy="150" r="5" fill={W} />
      <circle cx="186" cy="196" r="5" fill={W} />
      <rect x="150" y="38" width="60" height="18" rx="9" fill={W3} stroke={W2} />
      <rect x="160" y="45" width="40" height="4" rx="2" fill={W} />
      {targets.map((t) => (
        <g key={t.y}>
          <rect x="300" y={t.y} width="72" height="32" rx="10" fill={W3} stroke={W2} />
          <rect x="310" y={t.y + 12} width="52" height="8" rx="4" fill={W3} />
          <rect x="310" y={t.y + 12} width={t.w} height="8" rx="4" fill={W} />
        </g>
      ))}
      <rect x="40" y="226" width="44" height="8" rx="4" fill={W2} />
      <rect x="40" y="240" width="30" height="6" rx="3" fill={W3} />
    </Frame>
  );
}

/** 採用広告：スマホの広告と、成果のグラフ */
function Ads() {
  const bars = [
    { x: 220, h: 40 },
    { x: 248, h: 62 },
    { x: 276, h: 54 },
    { x: 304, h: 88 },
    { x: 332, h: 110 },
  ];
  return (
    <Frame id="art-ads" colors={["#0b1d3a", "#17b2d4"]}>
      <rect x="50" y="34" width="120" height="232" rx="22" fill={W3} stroke={W2} strokeWidth="1.5" />
      <rect x="92" y="44" width="36" height="6" rx="3" fill={W2} />
      <rect x="62" y="62" width="96" height="112" rx="12" fill={W} fillOpacity="0.85" />
      <circle cx="110" cy="108" r="24" fill="#17b2d4" fillOpacity="0.55" />
      <path d="M86 160l16-20 12 12 10-8 18 16z" fill="#0b1d3a" fillOpacity="0.35" />
      <rect x="62" y="186" width="80" height="8" rx="4" fill={W} />
      <rect x="62" y="200" width="56" height="8" rx="4" fill={W2} />
      <rect x="62" y="224" width="96" height="26" rx="13" fill={W} />
      <rect x="200" y="58" width="168" height="184" rx="14" fill={W3} stroke={W2} />
      <rect x="220" y="76" width="60" height="8" rx="4" fill={W} />
      <rect x="220" y="90" width="40" height="6" rx="3" fill={W2} />
      <path d="M216 214H352" stroke={W3} />
      {bars.map((b, i) => (
        <rect key={b.x} x={b.x} y={214 - b.h} width="18" height={b.h} rx="4" fill={i === bars.length - 1 ? W : W2} />
      ))}
      <polyline points="229,160 257,138 285,146 313,112 341,90" fill="none" stroke={W} strokeWidth="2.5" strokeLinejoin="round" />
      {[
        [229, 160],
        [257, 138],
        [285, 146],
        [313, 112],
        [341, 90],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3.5" fill="#0b1d3a" stroke={W} strokeWidth="2" />
      ))}
    </Frame>
  );
}

/** 社内の業務システム：カレンダーと自動化の歯車、チェックリスト */
function Automation() {
  const filled = new Set([3, 9, 10, 16, 22, 23, 24, 30]);
  const strong = new Set([10, 23]);
  return (
    <Frame id="art-auto" colors={["#12221b", "#2b9d68"]}>
      <rect x="40" y="56" width="200" height="188" rx="14" fill={W3} stroke={W2} />
      <rect x="56" y="72" width="70" height="10" rx="5" fill={W} />
      <circle cx="210" cy="77" r="4" fill={W2} />
      <circle cx="222" cy="77" r="4" fill={W2} />
      {Array.from({ length: 35 }, (_, i) => (
        <rect
          key={i}
          x={56 + (i % 7) * 25.5}
          y={96 + Math.floor(i / 7) * 28}
          width="21"
          height="23"
          rx="5"
          fill={strong.has(i) ? W : filled.has(i) ? W2 : W3}
        />
      ))}
      <circle cx="318" cy="110" r="36" fill="none" stroke={W} strokeWidth="11" strokeDasharray="9 7.96" />
      <circle cx="318" cy="110" r="27" fill="#1d6b47" stroke={W} strokeWidth="1.5" />
      <circle cx="318" cy="110" r="9" fill={W} />
      <rect x="262" y="170" width="110" height="74" rx="12" fill={W3} stroke={W2} />
      {[190, 208, 226].map((y, i) => (
        <g key={y}>
          <circle cx="280" cy={y} r="6" fill={i < 2 ? W : "none"} stroke={W} strokeWidth="1.5" />
          {i < 2 && <path d={`M277 ${y}l2.5 2.5 4-5`} fill="none" stroke="#1d6b47" strokeWidth="1.8" />}
          <rect x="294" y={y - 3} width={[60, 46, 64][i]} height="6" rx="3" fill={i < 2 ? W : W2} />
        </g>
      ))}
    </Frame>
  );
}

/** Webサイト・LP：重なったブラウザの画面 */
function Sites() {
  return (
    <Frame id="art-web" colors={["#26122d", "#ee8a4f"]}>
      <rect x="152" y="38" width="210" height="150" rx="12" fill={W3} stroke={W3} />
      <rect x="102" y="74" width="210" height="150" rx="12" fill={W3} stroke={W2} />
      <rect x="48" y="108" width="222" height="164" rx="12" fill="rgba(255,255,255,0.2)" stroke={W} strokeWidth="1.5" />
      {[64, 76, 88].map((x) => (
        <circle key={x} cx={x} cy="123" r="3.5" fill={W2} />
      ))}
      <rect x="104" y="118" width="120" height="10" rx="5" fill={W3} />
      <rect x="62" y="138" width="194" height="66" rx="8" fill={W3} />
      <rect x="76" y="152" width="112" height="12" rx="6" fill={W} />
      <rect x="76" y="170" width="84" height="7" rx="3.5" fill={W2} />
      <rect x="76" y="184" width="46" height="12" rx="6" fill={W} />
      {[62, 128, 194].map((x) => (
        <rect key={x} x={x} y="214" width="62" height="44" rx="6" fill={W3} />
      ))}
      <path d="M246 222v24l6-6 7 12 4-2-7-12h9z" fill={W} />
      <rect x="166" y="54" width="80" height="8" rx="4" fill={W2} />
      <rect x="116" y="90" width="90" height="8" rx="4" fill={W2} />
    </Frame>
  );
}

/** PCリプレイス：並んだノートPCと、全体の進み具合 */
function Rollout() {
  const cols = [50, 130, 210, 290];
  const rows = [42, 112, 182];
  return (
    <Frame id="art-pc" colors={["#111827", "#4d69d6"]}>
      {rows.map((y, r) =>
        cols.map((x, c) => {
          const i = r * 4 + c;
          const done = i < 9;
          return (
            <g key={i}>
              <rect x={x} y={y} width="56" height="36" rx="4" fill={W3} stroke={done ? W : W2} strokeWidth="1.5" />
              <rect x={x - 5} y={y + 39} width="66" height="5" rx="2.5" fill={W2} />
              {done ? (
                <g>
                  <circle cx={x + 54} cy={y + 2} r="9" fill={W} />
                  <path d={`M${x + 50} ${y + 2}l3 3 5-6`} fill="none" stroke="#111827" strokeWidth="2" />
                </g>
              ) : (
                <circle cx={x + 28} cy={y + 18} r="8" fill="none" stroke={W} strokeWidth="2" strokeDasharray="30 50" />
              )}
            </g>
          );
        }),
      )}
      <rect x="50" y="252" width="296" height="8" rx="4" fill={W3} />
      <rect x="50" y="252" width="222" height="8" rx="4" fill={W} />
      <rect x="50" y="268" width="60" height="6" rx="3" fill={W2} />
    </Frame>
  );
}

const ARTS: Record<string, () => ReactNode> = {
  "ai-career-diagnosis": Diagnosis,
  "resume-app": Resume,
  "form-relay-gcp": Relay,
  "referral-crm": Routing,
  "recruit-ads": Ads,
  "internal-systems": Automation,
  websites: Sites,
  "pc-replacement": Rollout,
};

export function ProjectArt({ slug }: { slug: string }) {
  const Art = ARTS[slug];
  return Art ? <Art /> : null;
}

export const ART_SLUGS = Object.keys(ARTS);
