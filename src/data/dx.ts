import { getProject, type Project } from "./projects";

/** DX推進・IT企画の職種向けのページ（/dx/）。事例の中身はトップと同じで、並び・見出し・まとめ方だけを変える */
export const DX_BASE = "/dx";

export type DxCategory = "業務改善・IT導入" | "生成AIの活用" | "Web・マーケティング";

export type DxCase = {
  slug: string;
  category: DxCategory;
  /** 帯に出す言葉（最大4つ） */
  tags: string[];
  /** 課題・打ち手・効果（職務経歴書の内容から、事例ごとにまとめ直したもの） */
  issue: string;
  action: string;
  effect: string;
};

/** この順で並べる：業務改善・IT導入 → 生成AIの活用 → Web・マーケティング */
export const dxCases: DxCase[] = [
  {
    slug: "internal-systems",
    category: "業務改善・IT導入",
    tags: ["業務の自動化", "ATS連携", "GAS", "社内SE"],
    issue:
      "マーケティング・採用部門の手作業を減らし、社内のIT環境を整える必要があった。面接を実施したかどうかの判定は、ATSのデータだけでは足りなかった",
    action:
      "「実施」の定義と5種類の判定結果を先に決め、Workspaceの監査ログと面接官のカレンダーを、ATSの応募データと照合して自動で判定する仕組みを作った。ATSは続ける・自作する・乗り換えるの3案を費用と期間で比べ、足りない判定だけを社内データで補ってATSに戻す構成にした",
    effect:
      "月約1,800件の応募と約730人の面接を、求人・広告・媒体別に自動で判定・集計（2026年10月時点）。判定ロジックは45件のテストケースで検証した",
  },
  {
    slug: "referral-crm",
    category: "業務改善・IT導入",
    tags: ["業務フローの設計", "CRM", "GAS", "営業との要件定義"],
    issue: "求人LPからの応募者を提携企業へ送客し、面談の実施まで連絡する作業を、手作業で行っていた",
    action:
      "営業担当と、振り分けのルール（企業ごとの比率、年齢・地域・営業時間の条件）と連絡の流れを定義。受付から送客先の選定、メール・SMSでの確定連絡とリマインドまでを自動化し、送客先の追加・停止・比率変更ができる管理画面と、振り分け先を事前に確かめるシミュレーターを用意した",
    effect:
      "振り分けと連絡の手作業をなくし、送客先ごとの比率どおりに配分。条件や比率の変更を、コードを直さずに管理画面で行えるようにした。LPは19パターンでABテストを実施",
  },
  {
    slug: "pc-replacement",
    category: "業務改善・IT導入",
    tags: ["リーダー", "PC 2,000台", "進行管理", "検証"],
    issue: "外資系企業の全支店で、対象のPC 2,000台を新しい機種に入れ替える必要があった（SES）",
    action:
      "全体の計画をガントチャートにまとめ、タスク表で5〜7人のメンバーの作業と進捗を管理。新しいPCのハードウェアとOSを検証し、ミスが起きやすい単純作業を自動化した",
    effect:
      "全支店2,000台のリプレイスを予定どおりに完了。作業の予定と進み具合をチーム全員が把握できるようにし、手作業によるミスが起きにくい仕組みにした",
  },
  {
    slug: "ai-career-diagnosis",
    category: "生成AIの活用",
    tags: ["生成AI", "企画", "個人情報の保護", "集客"],
    issue: "求人広告では、転職を考え始めた層と接点を持ちにくく、キャリア面談につなげる入口が必要だった",
    action:
      "33問の回答から向いている職種を採点し、AIが書いたレポートをメールで届けるWebアプリを企画・開発。点数と順位はコードで計算し、AIには説明文だけを書かせて出力を検証する設計にした。氏名・メールと回答は分けて保存した",
    effect: "要件定義から約2か月でリリース。AIの誤りが診断結果に混ざらない仕組みにした",
  },
  {
    slug: "resume-app",
    category: "生成AIの活用",
    tags: ["生成AI", "企画", "PDF", "集客"],
    issue: "Meta広告・リスティング広告・検索から、転職を考えている人を集める入口を作る（社内のツールとしても使う）",
    action:
      "13ステップの入力で、履歴書（JIS様式）と職務経歴書をPDFで作れるWebアプリを2人体制で企画・開発。自己PRと職務要約はAIで下書きを作り、AIの利用回数の上限と個人情報の扱いは、要件定義書で先に決めた",
    effect:
      "PDFをブラウザの中で作る方式に変え、端末によるレイアウトのずれをなくした。APIキーを置かず、データにはサーバー経由でしか触れない構成にした",
  },
  {
    slug: "websites",
    category: "Web・マーケティング",
    tags: ["Web制作", "CV計測", "Figma", "5人のチーム"],
    issue: "自社の採用・集客と、他社から受託した案件で、Webサイト・LPを作り続ける必要があった",
    action:
      "案件ごとに目的・ターゲット・計測の方法を決めてから、制作の範囲を定義。Figmaでのデザイン、Next.js・WordPressでの実装、GA4・GTMでの計測までを一貫して担当し、5人のチームの進行管理とレビューを行った",
    effect: "Webサイト・LPを30本以上制作。デザインと実装の受け渡しによる手戻りをなくした",
  },
  {
    slug: "form-relay-gcp",
    category: "Web・マーケティング",
    tags: ["LP", "個人情報の保護", "GCP", "仕様書"],
    issue: "M&A相談LPと採用LPで、個人情報を含む問い合わせ・応募を、安全に受け付ける仕組みが必要だった",
    action:
      "画面・フォームの項目・セキュリティの要件を仕様書にまとめてから実装。フォームから鍵を使わずにスプレッドシートへ記録する中継をGCPに置き、開発用の経路から本番のデータに届かないようにした",
    effect:
      "送信の待ち時間を約4秒から0.5〜0.7秒に短縮（追加費用なし）。合言葉が漏れても行の追加しかできない設計にし、2つ目のサイトにも同じ仕組みを使い回した",
  },
  {
    slug: "recruit-ads",
    category: "Web・マーケティング",
    tags: ["広告運用", "CVR 3.6%", "LP制作", "受託"],
    issue: "他社から受託し、採用広告からの応募と内定承諾を増やす必要があった",
    action:
      "ヒアリングで訴求とターゲットを設計し、LP・広告バナー・動画を制作。Meta広告・TikTok広告（月予算 平均50万円）を運用し、月次の定例で結果の報告と次の施策の提案を行った",
    effect: "CVR 3.6%、CPA 3,000〜5,000円で運用し、月2名の内定承諾につなげた。応募後のCRMの設計まで提案・担当した",
  },
];

export type DxWork = DxCase & { project: Project; no: number };

/** DX向けの並びの事例（番号はこの並びでつけ直す） */
export const dxWorks: DxWork[] = dxCases.map((c, i) => {
  const project = getProject(c.slug);
  if (!project) throw new Error(`dxCases: ${c.slug} が projects にありません`);
  return { ...c, project, no: i + 1 };
});

export const dxProfile = {
  heroMeta: "[ DX · IT planning · PM ]",
  /** 英字の大きな見出し */
  headline: ["DX & IT", "PLANNING & PM"],
  title: "DX推進・IT企画／社内SE・PM",
  lead: "人材サービス会社で、マーケティング・採用部門の業務改善と社内IT基盤の整備を担当しています。現場の困りごとを聞き、仕組みにして運用に定着させるまでを進めてきました。",
  stats: [
    { prefix: "", num: "5", unit: "年10ヶ月", label: "IT・Webの実務経験", icon: "career" },
    { prefix: "約", num: "1,800", unit: "件", label: "毎月の応募の面接実施を、自動で判定・集計", icon: "automation" },
    { prefix: "", num: "2,000", unit: "台", label: "PCリプレイスをリーダーとして完了", icon: "frontend" },
    { prefix: "", num: "5", unit: "人", label: "チームのPM（進行管理・レビュー・採用）", icon: "team" },
  ],
  worksLead: `業務改善・IT導入、生成AIの活用、Web・マーケティングの順に、${dxCases.length}つの事例を載せています。各事例の最初に、課題・打ち手・効果をまとめています。システムの実際の画面は伏せています。`,
  designsLead:
    "Web・マーケティングの事例で、構成（ワイヤーフレーム）とコピーの調整から、デザイン・実装まで担当した採用サイト・LPとWebアプリの画面です。",
  about: [
    "人材サービス会社のマーケティング事業部で、マーケティング・採用部門の業務改善と、社内IT基盤の整備を担当しています。面接実施の自動判定では、ATSの応募データ・面接官のカレンダー・Workspaceの監査ログを照合し、月約1,800件の応募と約730人の面接を、求人・広告・媒体別に見られるようにしました。",
    "社内SEとしては、GCPの組織と権限の設計、GitHub Organizationの管理、9拠点のネットワークの調査、Pマーク対応を担当し、2024年に社内で表彰（unsung hero賞）を受けました。SESでは、外資系企業の全支店でPC 2,000台のリプレイスを、リーダーとして予定どおりに完了しています。",
    "前職では、大田区の小中学校28校でICT指導員として、教員への操作説明と校内研修、端末やネットワークの不具合対応、よくある質問の手順書づくりを担当しました。",
  ],
  strengths: [
    { icon: "automation", text: "業務改善・IT企画（要件定義、複数案の費用・期間での比較、業務と連絡の流れの設計、GASとGoogle Workspace APIでの自動化）" },
    { icon: "compare", text: "ATSを続ける・自作する・乗り換えるの3案を費用と期間で比べ、足りない部分だけを補う構成の設計" },
    { icon: "network", text: "社内IT基盤（GCPの組織設計と権限・請求の管理、GitHub Organizationの管理、開発ルールの策定、ドメイン・DNS、9拠点のネットワーク、Pマーク対応）" },
    { icon: "security", text: "個人情報を扱う仕組みでの、アクセス制限と秘密情報の管理。日々の監視・脆弱性対応・社内啓発で、2024年に社内で表彰（unsung hero賞）" },
    { icon: "ai", text: "生成AIの業務活用（Vertex AIを使ったツールの企画からリリースまでと、AIの出力を検証する仕組みの設計）" },
    { icon: "team", text: "プロジェクト推進（ガントチャートとタスク表での進行管理、外注先の権限管理、5人のチームの進行管理・レビュー・採用面接）" },
    { icon: "sites", text: "Web・データ（GA4・GTMでのCV計測、Meta・TikTok・Google広告の設計、Figmaでの画面設計、Next.js・WordPressでの実装）" },
  ],
  approachJp: "仕事の進め方",
  principles: [
    {
      icon: "spec",
      title: "定義を先に決めて、テストで確かめる",
      body: "仕組みを作る前に、言葉の定義と判定のルールを決めます。面接実施の自動判定では、「実施」の定義と5種類の判定結果を先に決め、45件のテストケースで確認してから運用に乗せました。",
    },
    {
      icon: "compare",
      title: "作る・続ける・乗り換えるを比べて決める",
      body: "新しく作る前に、今の仕組みを続ける案や、ほかのサービスに乗り換える案と比べます。ATSは3案を費用と期間で比べ、足りない判定だけを社内データで補ってATSに戻す構成にしました。",
    },
    {
      icon: "team",
      title: "現場が自分で回せる形にする",
      body: "作って終わりにせず、使い続けられる形にします。送客・面談管理では、条件や比率の変更をコードを直さずに管理画面でできるようにし、振り分け先を事前に確かめられるシミュレーターも用意しました。",
    },
    {
      icon: "ai",
      title: "生成AIは、任せる範囲を決めて使う",
      body: "AI適職診断ツールでは、点数と順位はコードで計算し、AIには説明文だけを書かせて出力を検証しました。AIの誤りが結果に混ざらないように、任せる範囲を先に決めています。",
    },
  ],
  skills: [
    {
      category: "業務改善・自動化",
      icon: "automation",
      items: ["Google Apps Script（clasp）", "Google Workspace API（Admin SDK・Calendar・Gmail・Sheets）", "ATS連携の設計", "契約書・PDFの自動作成"],
    },
    {
      category: "社内IT基盤",
      icon: "network",
      items: ["GCP（組織・IAM・請求）", "GitHub Organizationの管理", "開発ルールの策定（Git運用・デプロイ方式）", "ドメイン・DNS", "拠点のネットワーク（9拠点）", "Pマーク対応"],
    },
    {
      category: "生成AI",
      icon: "ai",
      items: ["Vertex AI（Gemini）", "Claude Code", "Codex"],
    },
    {
      category: "プロジェクト推進",
      icon: "team",
      items: ["要件定義書・仕様書", "ガントチャート・タスク表", "外注先の管理", "採用面接・チーム編成"],
    },
    {
      category: "Web・計測",
      icon: "design",
      items: ["GA4", "GTM", "Meta広告", "TikTok広告", "Figma", "Next.js", "WordPress"],
    },
  ],
} as const;
