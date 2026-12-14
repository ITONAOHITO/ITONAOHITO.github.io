import images from "./design-images.json";

// 「Designs」に載せるサイトのデザイン。画像は scripts/design-images.mjs が作る（実在の方の氏名はぼかしてある）。

export type DesignShot = {
  id: string;
  /** sp：スマホの枠、pc：ブラウザの枠、board：画面の一部を切り出して並べた抜粋（枠なし） */
  device: "sp" | "pc" | "board";
  label: string;
  /** デザイン上の幅・高さ（px） */
  width: number;
  height: number;
  /** 長いページを切った画像。上から順に並べる */
  chunks: { src: string; height: number }[];
  /** カードで動かす、ページの上のほうだけの画像 */
  preview: { src: string; height: number };
};

/** 担当した工程（作業の順） */
export const DESIGN_STEPS = ["企画", "構成・WF", "コピー調整", "デザイン", "実装", "広告運用・改善"] as const;

export type DesignStep = (typeof DESIGN_STEPS)[number];

export type Design = {
  slug: string;
  title: string;
  titleEn: string;
  /** 種類（LP・採用サイト・Webアプリなど） */
  kind: string;
  /** 担当した工程（DESIGN_STEPS の順に書く） */
  scope: DesignStep[];
  tools: string[];
  summary: string;
  points: string[];
  /** 成果（事例のページの成果とつながるときに書く） */
  result?: string;
  /** 事例のページがあるときは、そのページ */
  caseSlug?: string;
  shots: DesignShot[];
};

type DesignText = Omit<Design, "shots">;

const TEXTS: DesignText[] = [
  {
    slug: "hr-recruit",
    title: "未経験人事職の特設採用ページ",
    titleEn: "HR Career Recruiting",
    kind: "採用LP",
    scope: ["企画", "構成・WF", "コピー調整", "デザイン", "実装", "広告運用・改善"],
    tools: ["Figma", "Figma AI", "Claude", "PHP", "HTML", "CSS", "JavaScript", "Meta広告", "GA4", "GTM"],
    summary:
      "未経験から人事職を目指す20代に向けた、特設の採用ページ。Meta広告から来る人の受け皿として、SNSを見て焦る気持ちへの共感から入り、先輩社員3人のキャリアの変化、数字で見る会社、募集要項、応募フォームまでを1ページにまとめました。",
    points: [
      "「こんな思いでSNSを見ていませんでしたか？」から始め、広告を見た人の気持ちに寄り添う入口に",
      "先輩社員3人の入社のきっかけと、入社後のキャリアを年表で見せ、未経験から人事になる道を具体的に",
      "応募ボタンをページの4か所に置き、フォームは年齢・氏名・電話番号・メールアドレスの4項目に絞る",
    ],
    result:
      "CASE 05 の成果（LP応募のCVR 3.6%、CPA 3,000〜5,000円、月2名の内定承諾）につながったLPの一例です。",
    caseSlug: "recruit-ads",
  },
  {
    slug: "new-graduate",
    title: "新卒採用サイト",
    titleEn: "New Graduate Recruiting",
    kind: "採用サイト",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: [
      "Figma",
      "Figma AI",
      "Claude",
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "HTML",
      "CSS",
      "JavaScript",
      "Tailwind CSS",
      "GSAP",
      "Motion",
      "Lenis",
      "React Hook Form",
      "Zod",
    ],
    summary:
      "新卒向けの採用サイト。「何者でもない。だから、何者にでもなれる。」をコピーに、社員インタビュー、数字で見る会社、研修とキャリアの道筋、募集要項、エントリーまでを1ページにまとめました。",
    points: [
      "写真とガラス調のカードで、オフィスの空気感が伝わる構成に",
      "悩み → 数字 → キャリアの道筋 → インタビューの順で、不安を一つずつ解消する流れ",
      "エントリーは5段階に分けて、入力の負担を軽く",
    ],
  },
  {
    slug: "ai-career-diagnosis",
    title: "AI適職診断ツール",
    titleEn: "AI Career Report",
    kind: "LP・Webアプリ",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: ["Figma", "Figma AI", "Claude", "Next.js（App Router）", "React", "TypeScript", "HTML", "CSS"],
    summary:
      "今の経験・興味・希望条件から、今すぐ狙える仕事と、これから広がる選択肢をレポートにする診断ツールのLP。よくある「タイプ診断」との違いを比べて見せ、診断の流れと考え方まで説明しています。",
    points: [
      "「〇〇タイプです」で終わらないことを、よくある診断との比較で一目で伝える",
      "無料・約5分・会員登録なしを、ファーストビューの丸いバッジで強調",
      "診断の根拠（職業興味の6領域・O*NET）を載せて、信頼感をつくる",
    ],
    caseSlug: "ai-career-diagnosis",
  },
  {
    slug: "sales-lp",
    title: "営業派遣LP",
    titleEn: "Sales Career",
    kind: "採用LP",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: ["Figma", "Figma AI", "Claude", "Node.js", "HTML", "CSS", "JavaScript"],
    summary:
      "営業経験者に向けた、営業職ポジション限定の採用LP。悩み → 解決 → 3つのポイント → キャリアモデル → モデル年収 → 流れ → よくある質問 → エントリーの順で、転職を迷う人の背中を押す構成です。",
    points: [
      "赤と白の斜めのラインで、営業らしい勢いと前向きさを表現",
      "インサイドセールス・フィールドセールス・カスタマーサクセスの働き方を、カードで比べられるように",
      "モデル年収をグラフで見せ、収入のイメージを具体的に",
    ],
  },
  {
    slug: "care-home",
    title: "老人ホーム紹介サービス",
    titleEn: "Care Home Support",
    kind: "LP",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: ["Figma", "Figma AI", "Claude", "Node.js", "HTML", "CSS", "JavaScript"],
    summary:
      "親の施設探しに悩む家族に向けた、老人ホーム・介護施設の無料入居相談サービスのLP。やわらかい緑とイラストで不安を和らげ、ファーストビューから約1分で相談を始められるようにしています。",
    points: [
      "縦書きのコピーと手書き風の図形で、相談しやすい温かい雰囲気に",
      "施設探しが難しい理由を「情報・受け入れ・費用」の3つの壁に整理",
      "フォームを名前の入力1つから始め、入力のハードルを下げる",
    ],
  },
  {
    slug: "lervan-lp",
    title: "CA向けキャリア相談LP（Lervan）",
    titleEn: "Career Advisor Career",
    kind: "LP",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: ["Figma", "Figma AI", "Claude", "Node.js", "HTML", "CSS", "JavaScript"],
    summary:
      "キャリアアドバイザー経験者に向けた、キャリア相談サービスのLP。転職だけでなく、年収アップ・働き方・副業・キャリアチェンジの4つの道を、実際に紹介できる求人と並べて比べられる構成です。",
    points: [
      "赤と濃紺の強いコントラストで、ハイクラス向けの信頼感を出す",
      "相談で多い悩みを数字のグラフで見せ、共感から入る",
      "一般的な転職エージェントとの違いを、比較表で示す",
    ],
  },
  {
    slug: "startup-lp",
    title: "起業支援LP（Synapse）",
    titleEn: "Startup Support",
    kind: "LP",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: ["Figma", "Figma AI", "Claude", "Node.js", "HTML", "CSS", "JavaScript"],
    summary:
      "事業アイデアを持つ人に向けた、資金と事業リソースを提供する起業支援プロジェクトのLP。六角形の写真とドットの矢印で、アイデアが事業になっていく流れを表現しました。",
    points: [
      "青から緑のグラデーションで、新しいことが始まる明るさを出す",
      "「あなた × Synapse」の図で、提供できるものを一目で伝える",
      "完成した事業計画はいらないことを強調し、相談のハードルを下げる",
    ],
  },
  {
    slug: "perk-recruit",
    title: "特典付き特設採用ページ",
    titleEn: "Special Recruiting",
    kind: "採用LP",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: ["Figma", "Figma AI", "Claude", "PHP", "HTML", "CSS", "JavaScript"],
    summary:
      "このページから応募した人だけの入社特典（提携ジム・エステに毎月通える）を打ち出した、特設の採用ページ。黒を基調に、写真と斜めのレイアウトで勢いを出しています。",
    points: [
      "特典をファーストビューのすぐ下に置き、応募の理由をつくる",
      "13の福利厚生を、大きな番号と短い説明で一覧に",
      "募集職種を一覧で並べ、そのまま応募フォームへつなぐ",
    ],
  },
  {
    slug: "office-agent",
    title: "事務職志望者向け転職エージェント",
    titleEn: "Office Career Agent",
    kind: "LP",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: ["Figma", "Figma AI", "Claude", "PHP", "HTML", "CSS", "JavaScript"],
    summary:
      "仕事もプライベートも大切にしたい20代の女性に向けた、事務職に特化した転職エージェントのLP。コーラルのグラデーションと吹き出しで、親しみやすさを出しています。",
    points: [
      "「#定時上がりが日常」などのハッシュタグで、理想の毎日を想像させる",
      "悩みを吹き出しにして、読む人の気持ちを代弁する",
      "利用者の声に、前職と年収の変化を添えて具体的に",
    ],
  },
  {
    slug: "it-agent",
    title: "未経験者向けIT業界転職エージェント",
    titleEn: "IT Career Agent",
    kind: "LP",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: ["Figma", "Figma AI", "Claude", "PHP", "HTML", "CSS", "JavaScript"],
    summary:
      "IT業界が未経験の人に向けた転職エージェントのLP。青と緑の配色とイラストで、未経験の不安 → サポート内容 → キャリアステップ → 利用者の声の順に、安心感を伝えます。",
    points: [
      "よくある悩みをQ&Aの形にして、一つずつ答える構成",
      "書類選考の通過率など、サポートの効果を数字で見せる",
      "未経験からのキャリアステップを、年収の変化とあわせて図にする",
    ],
  },
  {
    slug: "resume-app",
    title: "履歴書・職務経歴書作成ツール",
    titleEn: "AI Resume Builder",
    kind: "Webアプリ",
    scope: ["構成・WF", "コピー調整", "デザイン", "実装"],
    tools: [
      "Figma",
      "Figma AI",
      "Claude",
      "Next.js",
      "TypeScript",
      "Node.js",
      "HTML",
      "CSS",
      "JavaScript",
      "Tailwind CSS",
    ],
    summary:
      "ステップに沿って入力するだけで、履歴書（JIS様式）と職務経歴書をPDFで作れるWebアプリ。入力と同時に書類のプレビューが更新される画面を、デザインから実装まで担当しました。ここでは、ファーストビューと、入力画面の一部を抜き出して載せています（入力は架空の見本です）。",
    points: [
      "13のステップを上部のタブで見せ、今どこまで進んだかが分かるように",
      "左に入力、右に書類のプレビューを並べ、仕上がりを見ながら入力できる",
      "職務要約や自己PRは、入力した経歴をもとにAIで下書きを作れる",
    ],
    caseSlug: "resume-app",
  },
];

const IMAGES = images as Record<string, DesignShot[]>;

export const designs: Design[] = TEXTS.map((text) => ({ ...text, shots: IMAGES[text.slug] ?? [] }));
