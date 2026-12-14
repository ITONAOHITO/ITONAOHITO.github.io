import type { YearMonth } from "@/lib/period";
import type { ShapeName } from "@/lib/scene/keyframes";

export const PHASES = [
  "要件定義",
  "基本設計",
  "詳細設計",
  "製造",
  "試験",
  "運用・保守",
  "構築・設定",
  "監視",
  "障害対応",
  "補助",
  "その他",
] as const;

export type Phase = (typeof PHASES)[number];

export type Project = {
  slug: string;
  no: number;
  title: string;
  /** 英字の見出し（カードと詳細ページの大きな文字） */
  titleEn: string;
  /** 背景の3Dで、この事例を表す形 */
  shape: ShapeName;
  summary: string;
  start: YearMonth;
  end: YearMonth;
  role: string;
  teamSize: string;
  industry: string;
  purpose: string;
  system: string;
  method: string;
  position: string;
  phaseNote: string;
  phases: Phase[];
  tasks: { label: string; text: string }[];
  /** design：その成果につながった作品として見せるデザイン（Designs の slug） */
  results: (string | { text: string; design: string })[];
  stack: {
    infra: string[];
    db: string[];
    languages: string[];
    tools: string[];
  };
  tags: string[];
};

export const projects: Project[] = [
  {
    slug: "ai-career-diagnosis",
    no: 1,
    title: "AI適職診断ツール",
    titleEn: "AI CAREER DIAGNOSIS",
    shape: "sparkle",
    summary: "33問の回答から向いている職種を採点し、AIが書いたレポートをメールで届けるWebアプリ",
    start: { year: 2026, month: 9 },
    end: { year: 2026, month: 11 },
    role: "PM",
    teamSize: "1人",
    industry: "人材サービス",
    purpose: "求人広告では接点を持ちにくい転職検討層を集め、キャリア面談につなげる",
    system: "33問の回答から向いている職種を採点し、AIが書いたレポートをメールで届けるWebアプリ",
    method: "仕様書とテストを先に作り、フェーズごとに実装と確認を繰り返す（Claude Codeを活用）",
    position: "PM兼フルスタックエンジニア（1人で担当）",
    phaseNote: "要件定義 〜 リリース・運用",
    phases: ["要件定義", "基本設計", "詳細設計", "製造", "試験", "運用・保守", "構築・設定"],
    tasks: [
      { label: "要件定義", text: "集客の目的、個人情報の扱い、利用回数の上限などの要件を整理" },
      { label: "設計", text: "採点ロジックの仕様書、Figmaでの画面設計、Firestoreのデータ設計、処理フロー図を作成" },
      {
        label: "開発・実装",
        text: "Next.js（App Router）で診断画面とAPIを実装。レポートの生成（Vertex AI）とメール送信はCloud Functionsで非同期に実行し、利用者を待たせない構成にした",
      },
      { label: "テスト", text: "仕様書の入力例をVitestのテストにしてから実装。Firebase Emulatorで本番データに触れずに検証" },
      {
        label: "セキュリティ",
        text: "Firestoreはブラウザから直接読めない設定にし、サーバー経由に限定。氏名・メールと回答を分けて保存し、秘密情報はSecret Managerで管理。App Check（reCAPTCHA Enterprise）と1日2回の上限でbot対策",
      },
    ],
    results: [
      "点数と順位はコードで計算し、AIには説明文だけを書かせて出力を検証。AIの誤りが診断結果に混ざらない設計にした",
      "要件定義からリリースまで約2か月で公開",
    ],
    stack: {
      infra: ["macOS", "GCP（Firebase）"],
      db: ["Firestore"],
      languages: ["TypeScript", "Next.js", "React"],
      tools: [
        "Firebase（App Hosting, Cloud Functions, App Check）",
        "Vertex AI（Gemini）",
        "Secret Manager",
        "Gmail API",
        "Vitest",
        "GitHub",
        "Figma",
        "Claude Code",
      ],
    },
    tags: ["Next.js", "TypeScript", "Firebase", "Vertex AI"],
  },
  {
    slug: "resume-app",
    no: 2,
    title: "AI履歴書・職務経歴書作成アプリ",
    titleEn: "AI RESUME BUILDER",
    shape: "sheet",
    summary: "13ステップの入力で、履歴書（JIS様式）と職務経歴書をPDFで作れるWebアプリ。自己PRと職務要約はAIで下書きを作れる",
    start: { year: 2025, month: 10 },
    end: { year: 2026, month: 11 },
    role: "PM",
    teamSize: "1人",
    industry: "人材サービス",
    purpose: "履歴書・職務経歴書を、ステップに沿った入力とAIの下書きで短時間に作れるようにし、応募までの手間を減らす",
    system: "Next.js（静的書き出し）の入力画面と、Cloud Functions・Firestore・Vertex AIで作るPDF作成アプリ。PDFはブラウザ内で作り、サーバーには送らない",
    method: "要件定義書を先に作り、機能ごとにブランチで開発して本番へ反映（Claude Codeを活用）",
    position: "PM兼フルスタックエンジニア（1人で担当）",
    phaseNote: "要件定義 〜 リリース・運用",
    phases: ["要件定義", "基本設計", "詳細設計", "製造", "試験", "運用・保守", "構築・設定"],
    tasks: [
      { label: "要件定義", text: "入力項目、AI生成とPDF作成の回数上限、データの保存先と扱い、セキュリティの方針を要件定義書にまとめた" },
      {
        label: "開発・実装",
        text: "13ステップの入力フォームと、履歴書・職務経歴書のリアルタイムプレビューを実装。PDFは@react-pdf/rendererでブラウザ内でベクター形式で作り、文字の選択・検索ができるようにした",
      },
      {
        label: "AI文章生成",
        text: "自己PRと職務要約の下書きを、Cloud FunctionsからVertex AI（Gemini）を呼んで作る。APIキーは使わず、実行用のサービスアカウントの権限で呼ぶ",
      },
      {
        label: "セキュリティ",
        text: "FirestoreとCloud Storageはブラウザからの読み書きをすべて拒否し、Functions経由に限定。App Check（reCAPTCHA Enterprise）、1日の回数上限、入力の検査で不正利用を防ぐ",
      },
      {
        label: "データ連携",
        text: "PDFを作った人の入力内容をFirestoreに保存し、Google Sheetsに記録。値が数式として実行されないよう、書き込む前に加工する",
      },
    ],
    results: [
      "PDFの作成をブラウザ内のベクター形式に変え、画面幅や端末によるレイアウトのずれをなくした",
      "AIの呼び出しをサーバー側（Vertex AI）に移し、ブラウザにもリポジトリにも鍵を置かない構成にした",
      "データベースとストレージをブラウザから全拒否にし、ルールはテストで確かめてから反映した",
    ],
    stack: {
      infra: ["macOS", "GCP（Firebase）"],
      db: ["Firestore", "Cloud Storage"],
      languages: ["TypeScript", "Next.js", "React", "Tailwind CSS"],
      tools: [
        "Firebase（Hosting, Cloud Functions, App Check）",
        "Vertex AI（Gemini）",
        "@react-pdf/renderer",
        "Google Sheets API",
        "Secret Manager",
        "GitHub",
        "Claude Code",
      ],
    },
    tags: ["Next.js", "Firebase", "Vertex AI", "PDF"],
  },
  {
    slug: "form-relay-gcp",
    no: 3,
    title: "M&A相談LP・採用LPと送信の仕組み（GCP）",
    titleEn: "SECURE FORM RELAY",
    shape: "shield",
    summary: "PHPのフォームから、Cloud Runの中継関数を通してスプレッドシートに記録する仕組み（2サイト・計4系統）",
    start: { year: 2026, month: 9 },
    end: { year: 2026, month: 11 },
    role: "PM",
    teamSize: "2人",
    industry: "人材サービス（M&A相談・採用）",
    purpose: "人材業界向けのM&A相談LPと、人材紹介会社のキャリアアドバイザー採用LPで、問い合わせ・応募を受け付ける",
    system: "PHPのフォームから、Cloud Runに置いた中継の関数を通してスプレッドシートに記録する仕組み（2サイト、開発用・本番用で計4系統）",
    method: "仕様書を先に作り、機能ごとにブランチとプルリクエストで実装・確認・リリース",
    position: "PM兼フルスタックエンジニア（2人体制）",
    phaseNote: "要件定義 〜 設計・実装 〜 インフラ構築・運用",
    phases: ["要件定義", "基本設計", "詳細設計", "製造", "試験", "運用・保守", "構築・設定"],
    tasks: [
      { label: "要件定義", text: "画面、フォームの項目、スプレッドシートの列、セキュリティの要件をまとめた仕様書を作成" },
      { label: "実装", text: "HTML/CSS/JavaScriptで画面を、PHPでフォームの受信・入力チェック・reCAPTCHA v3の判定・メール送信を実装" },
      {
        label: "GCP",
        text: "鍵を使わずにスプレッドシートへ書き込む中継の関数をCloud Run（Node.js）で構築。合言葉はSecret Managerで管理し、書き込み先ごとに実行アカウントを分けて、開発用の経路から本番のデータに届かないようにした",
      },
      {
        label: "ユーザビリティ",
        text: "Cloud Runが止まっている間は送信に約4秒かかるため、起動時に接続を準備し、Xserverのcronで5分ごとに起こしておく仕組みにした",
      },
      {
        label: "CI/CD",
        text: "GitHub Actionsで構文・脆弱性・秘密情報の混入・テストを自動チェック。本番用のリポジトリを分け、pushで本番へ自動デプロイ",
      },
      { label: "計測", text: "GTMの設定と、SNS広告のクリックIDを応募データに残す仕組み" },
    ],
    results: [
      "フォーム送信の待ち時間を約4秒から0.5〜0.7秒に短縮。追加費用なし（Cloud Runの無料枠内、Xserverのcronは無料）",
      "合言葉が漏れても、できるのは行の追加だけ（過去の応募を読む・消すことはできない）にして、個人情報が漏れない設計にした",
      "1つ目のサイトで作った仕組みを、2つ目のサイトにもそのまま使い回した",
    ],
    stack: {
      infra: ["Xserver（Linux）", "GCP（Cloud Run）"],
      db: ["Googleスプレッドシート"],
      languages: ["PHP 8.3", "Node.js 22", "JavaScript", "HTML / CSS"],
      tools: [
        "Cloud Run",
        "Secret Manager",
        "IAM",
        "Google Sheets API",
        "reCAPTCHA v3",
        "GitHub Actions",
        "Xserver cron",
        "GTM",
        "Figma",
      ],
    },
    tags: ["Cloud Run", "PHP", "Node.js", "GitHub Actions"],
  },
  {
    slug: "referral-crm",
    no: 4,
    title: "送客・面談管理システム",
    titleEn: "REFERRAL CRM",
    shape: "spinner",
    summary: "応募を条件と比率に応じて送客先へ振り分ける求人LPと、面談の連絡を自動化するCRM（GAS）",
    start: { year: 2024, month: 10 },
    end: { year: 2026, month: 11 },
    role: "PM",
    teamSize: "3人",
    industry: "人材サービス",
    purpose: "求人LPからの応募者を提携企業へ送客し、面談の実施までの連絡を自動化する",
    system: "応募を条件と比率に応じて送客先へ振り分ける求人LPと、面談の設定・連絡・リマインドを管理するCRM（GAS）",
    method: "営業担当と要件を固め、機能ごとに実装・リリース",
    position: "PM兼開発担当（設計と実装は1人で担当）",
    phaseNote: "要件定義（営業担当と2人で実施）、基本設計 〜 運用・保守",
    phases: ["要件定義", "基本設計", "詳細設計", "製造", "試験", "運用・保守"],
    tasks: [
      {
        label: "要件定義",
        text: "営業担当と、振り分けのルール（企業ごとの比率、年齢・地域・営業時間の条件）と連絡の流れを定義",
      },
      {
        label: "振り分け",
        text: "条件に合う企業を絞り込み、比率どおりに配分する処理をPHPで実装。送客先の追加・停止・比率変更ができる管理画面と、振り分け先を事前に確認できるシミュレーターを作成",
      },
      { label: "計測", text: "Meta PixelとコンバージョンAPIで同じイベントIDを使い、広告成果の二重計上を防止" },
      {
        label: "CRM",
        text: "GASで、応募の検知と受付メール、送客先の選定（最大3社、月ごとの件数で偏りを防止）、メール・SMSでの確定連絡とリマインドを自動化",
      },
      {
        label: "品質・運用",
        text: "フォームの二重送信と、スクリプト自身の書き込みによる再実行を防止。GitHub Actionsで本番へ自動デプロイ。SMS APIの認証情報はコードと分けて管理",
      },
    ],
    results: [
      "振り分けと連絡の手作業をなくし、送客先ごとの比率どおりに配分",
      "条件や比率の変更を、コードを直さずに管理画面で行えるようにした",
      "LPを版ごとに管理し、19パターンでABテストを実施",
    ],
    stack: {
      infra: ["macOS", "Google Workspace"],
      db: ["MySQL（WordPress）", "Googleスプレッドシート"],
      languages: ["PHP", "JavaScript", "GAS", "WordPress"],
      tools: ["Contact Form 7", "Meta コンバージョンAPI", "GTM", "GitHub Actions", "clasp", "SMS配信API"],
    },
    tags: ["PHP", "WordPress", "GAS", "Meta CAPI"],
  },
  {
    slug: "recruit-ads",
    no: 5,
    title: "採用広告の運用・LP制作（受託）",
    titleEn: "RECRUIT ADS & LP",
    shape: "horn",
    summary: "Meta広告・TikTok広告での採用広告の運用と、応募の受け皿となるLPの制作・改善",
    start: { year: 2024, month: 10 },
    end: { year: 2026, month: 3 },
    role: "ディレクター",
    teamSize: "2人",
    industry: "人材サービス（採用支援）",
    purpose: "他社から受託し、採用広告からの応募と内定承諾を増やす",
    system: "Meta広告・TikTok広告での採用広告の運用と、応募の受け皿となるLPの制作・改善",
    method: "月次の定例で成果を共有し、改善を繰り返す",
    position: "ディレクター兼デザイナー・コーダー（営業担当1人との2人体制。企画から運用・報告までの実務は1人で担当）",
    phaseNote: "ヒアリング・企画 〜 デザイン・実装 〜 広告運用・改善",
    phases: ["要件定義", "基本設計", "製造", "試験", "運用・保守", "その他"],
    tasks: [
      { label: "企画", text: "クライアントへのヒアリング、訴求とターゲットの設計" },
      { label: "デザイン・実装", text: "Figmaでのデザイン、LPのコーディング、広告バナーと動画の制作" },
      { label: "運用", text: "Meta広告・TikTok広告の配信設定と改善、GA4・GTMでの計測設定" },
      { label: "報告・提案", text: "月次の定例会議で結果を報告し、次の施策を提案" },
    ],
    results: [
      {
        text: "広告成果地点はLP応募として、CVR 3.6%、CPA 3,000〜5,000円で運用し、月2名の内定承諾につなげた",
        design: "hr-recruit",
      },
      "企画から制作、広告運用、報告までを1人で担当。広告運用だけでなく、応募後のCRMの設計まで提案・担当した",
      "依頼には当日中に返答し、対応の見通しを伝えた",
    ],
    stack: {
      infra: ["macOS"],
      db: [],
      languages: ["HTML", "CSS", "JavaScript"],
      tools: ["Figma", "Meta広告", "TikTok広告", "GA4", "GTM"],
    },
    tags: ["Figma", "Meta広告", "TikTok広告", "GA4"],
  },
  {
    slug: "internal-systems",
    no: 6,
    title: "社内業務システム（GAS）・社内IT基盤",
    titleEn: "WORKSPACE AUTOMATION",
    shape: "gear",
    summary: "GASとGoogle Workspace APIを使った社内の業務システム群と、社内のIT基盤（GCP、GitHub、ネットワーク）",
    start: { year: 2022, month: 6 },
    end: { year: 2026, month: 11 },
    role: "SE",
    teamSize: "1人",
    industry: "人材サービス",
    purpose: "マーケティング・採用部門の手作業を減らし、社内のIT環境を整える",
    system: "GASとGoogle Workspace APIを使った社内の業務システム群と、社内のIT基盤（GCP、GitHub、ネットワーク）",
    method: "利用部門の要望を聞いて小さく作り、運用しながら改善",
    position: "社内SE兼開発担当（1人で担当）",
    phaseNote: "要件定義 〜 運用・保守",
    phases: ["要件定義", "基本設計", "詳細設計", "製造", "試験", "運用・保守", "構築・設定"],
    tasks: [
      {
        label: "面接実施の自動判定",
        text: "Workspaceの監査ログ（Admin SDK Reports API）と面接官のカレンダーを、ATSの応募データと照合して面接の実施を自動で判定・集計。「実施」の定義と5種類の判定結果を先に決め、氏名だけでは本人と紐づけない照合ルールを設計",
      },
      {
        label: "ATS連携の設計",
        text: "ATSを続ける・自作する・乗り換えるの3案を費用と期間で比べ、足りない判定だけを社内データで補ってATSに戻す構成を設計",
      },
      { label: "業務効率化", text: "契約書の自動生成、PDFへの自動転記などのツールをGASで開発し、保守運用" },
      {
        label: "社内SE",
        text: "GCPの組織と権限の設計、GitHub Organizationでのリポジトリと外注先の権限管理、拠点ネットワークの調査、Pマーク対応",
      },
    ],
    results: [
      "月約1,800件の応募と約730人の面接を、求人・広告・媒体別に自動で判定・集計（2026年10月時点）",
      "GASの実行時間の上限に合わせて約4分ごとに処理位置を保存し、続きから再開できる作りにした。判定ロジックは45件のテストケースで検証",
    ],
    stack: {
      infra: ["macOS", "Google Workspace", "GCP"],
      db: ["Googleスプレッドシート"],
      languages: ["GAS", "JavaScript"],
      tools: ["Admin SDK Reports API", "Calendar API", "Gmail API", "Sheets API", "clasp", "GitHub"],
    },
    tags: ["GAS", "Workspace API", "GCP", "社内SE"],
  },
  {
    slug: "websites",
    no: 7,
    title: "Webサイト・LP（30本以上）",
    titleEn: "WEBSITES & LPS",
    shape: "window",
    summary: "コーポレートサイト、新卒・中途の採用サイト、求人・集客LPの企画からデザイン・実装・計測まで",
    start: { year: 2023, month: 10 },
    end: { year: 2026, month: 11 },
    role: "PM",
    teamSize: "5人",
    industry: "人材サービス",
    purpose: "自社の採用・集客と、他社から受託したWebサイト・LPの制作",
    system: "コーポレートサイト、新卒・中途の採用サイト、求人・集客LP（30本以上）",
    method: "案件ごとに要件定義からデザイン・実装・公開までを進行",
    position: "PM兼デザイナー・エンジニア（5人のチーム）",
    phaseNote: "要件定義 〜 デザイン・実装 〜 公開後の改善",
    phases: ["要件定義", "基本設計", "詳細設計", "製造", "試験", "運用・保守"],
    tasks: [
      { label: "要件定義", text: "目的とターゲット、必要な機能、計測の方法を決め、制作の範囲を定義" },
      { label: "デザイン", text: "Figmaでワイヤーフレームとデザインを作成" },
      {
        label: "開発・実装",
        text: "採用ページ・サービスページはNext.js（TypeScript）、そのほかのサイト・LPはWordPress（PHP）で実装。採用サイトはReact Hook FormとZodで入力を検証し、Google Sheets APIで応募を自動登録",
      },
      { label: "計測", text: "GA4・GTMでコンバージョン計測を設定し、広告経由の流入元を保存" },
      { label: "法令確認", text: "職業安定法・景品表示法などの表記を公開前に確認" },
      { label: "マネジメント", text: "5人のチームの進行管理とレビュー、メンバーの採用面接とチーム編成" },
      { label: "運用", text: "GitHubでコードを管理し、GitHub Actionsで自動デプロイ" },
    ],
    results: [
      "デザインから実装・計測までを一貫して担当し、デザインと実装の間の受け渡しによる手戻りをなくした",
      "Webサイト・LPを30本以上制作",
    ],
    stack: {
      infra: ["macOS"],
      db: ["MySQL（WordPress）"],
      languages: ["PHP", "TypeScript", "JavaScript", "HTML / CSS", "WordPress", "Next.js", "React", "Tailwind CSS"],
      tools: ["Figma", "GitHub", "GitHub Actions", "GA4", "GTM", "Google Sheets API", "Claude Code"],
    },
    tags: ["Next.js", "TypeScript", "WordPress", "Figma"],
  },
  {
    slug: "pc-replacement",
    no: 8,
    title: "PCリプレイス（全支店2,000台）",
    titleEn: "PC ROLLOUT 2,000",
    shape: "laptop",
    summary: "外資系企業の全支店で、対象PC 2,000台のリプレイスとハードウェア・OSの検証",
    start: { year: 2022, month: 5 },
    end: { year: 2023, month: 9 },
    role: "リーダー",
    teamSize: "5〜7人",
    industry: "自動車",
    purpose: "外資系企業の全支店で、PCを新しい機種に入れ替える",
    system: "全支店の対象PC 2,000台のリプレイスと、ハードウェア・OS（Windows・macOS）の検証",
    method: "ガントチャートで全体の計画を立て、タスク表で担当と進捗を管理",
    position: "リーダー（5〜7人のチーム）",
    phaseNote: "試験（ハードウェア・OSの検証）、構築・設定、運用",
    phases: ["試験", "運用・保守", "構築・設定"],
    tasks: [
      {
        label: "計画・進行管理",
        text: "全支店2,000台のリプレイスの計画をガントチャートにまとめ、タスク表でメンバーの作業と進捗を管理",
      },
      { label: "テスト", text: "新しいPCのハードウェアとOSの動作検証" },
      { label: "運用", text: "PC機器の管理" },
      { label: "業務改善", text: "ミスが起きやすい単純作業を自動化" },
    ],
    results: [
      "全支店2,000台のリプレイスを予定どおりに完了",
      "ガントチャートとタスク表で、全支店・2,000台の作業の予定と進み具合をチーム全員が把握できるようにした",
      "ミスが多かった単純作業を自動化し、手作業によるミスが起きにくい仕組みにした",
    ],
    stack: {
      infra: ["macOS", "Windows"],
      db: [],
      languages: [],
      tools: ["Microsoft Teams", "Excel", "Word"],
    },
    tags: ["リーダー", "Windows", "macOS"],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
