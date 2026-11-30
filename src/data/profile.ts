export const profile = {
  name: "伊藤 尚仁",
  nameEn: "ITO NAOHITO",
  title: "Webアプリ開発・PM／フルスタックエンジニア",
  lead: "人材サービス会社で、社内のWebアプリと業務システムの開発を、要件定義から設計・実装・運用まで担当しています。",
  github: "https://github.com/ITONAOHITO",
  repository: "https://github.com/ITONAOHITO/ITONAOHITO.github.io",
  /** 英字の大きな見出し（トップページ） */
  headline: ["FULL-STACK", "ENGINEER & PM"],
  /** 数字は大きな英字、単位は日本語で表示する（prefix + num + unit で元の表記になる） */
  stats: [
    { prefix: "", num: "4", unit: "年8ヶ月", label: "IT・Webの実務経験", icon: "career" },
    { prefix: "約", num: "2", unit: "か月", label: "AI適職診断ツールを要件定義からリリース", icon: "launch" },
    { prefix: "", num: "30", unit: "本以上", label: "Webサイト・LPを制作", icon: "sites" },
    { prefix: "", num: "5", unit: "人", label: "チームのPM（進行管理・レビュー・採用）", icon: "team" },
  ],
  /** icon は技術の名前（ロゴ）か、考え方のキー（components/Icon.tsx の CONCEPTS） */
  strengths: [
    { icon: "Next.js", text: "Next.js／TypeScript（実務2年以上）とFirebase（GCP）を使ったWebアプリ・Webサイトの要件定義から設計・実装・運用まで（1人でのフルスタック開発）" },
    { icon: "GCP", text: "GCP（Cloud Run・Secret Manager・IAM）とGitHub Actionsを使った、鍵を置かない安全な連携とCI/CDの構築" },
    { icon: "GAS", text: "GAS（実務4年以上）とGoogle Workspace API（Admin SDK・Calendar・Gmail・Sheets）を使った業務システムの開発と保守運用" },
    { icon: "WordPress", text: "WordPress／PHP（実務3年以上）でのWebサイト・LPの構築と機能開発（応募の自動振り分け、Meta コンバージョンAPI連携）" },
    { icon: "Figma", text: "Figmaでのデザインから実装・計測までの一貫した対応（Webサイト・LP 30本以上）" },
    { icon: "team", text: "5人のチームのPM（進行管理、レビュー、外注先の権限管理、メンバーの採用面接とチーム編成）" },
    { icon: "network", text: "社内SE業務（GCPの組織と権限の設計、GitHub Organizationの管理、ネットワーク調査、Pマーク対応）と、PC 2,000台のリプレイスのリーダー経験" },
    { icon: "Claude", text: "Claude Code・Codexを使った開発（仕様とテストを先に決め、品質を保ちながら短期間で作る）" },
  ],
  about: [
    "Next.js・TypeScriptでは2年以上、採用ページやサービスページを開発してきました。直近では、Next.js・Firebase・Vertex AIを使ったAI適職診断ツールを1人で開発し、要件定義から約2か月でリリースしました。",
    "社内SEとしては、GCPの組織と権限の設計、GitHub Organizationの管理、ネットワークの調査、Pマーク対応を行っています。SESでは、外資系企業の全支店でPC 2,000台のリプレイスをリーダーとして進めました。",
    "今後は、Next.js・GCPを使った新規開発に要件定義の段階から参加し、権限・セキュリティ・運用まで見据えた仕組みづくりで貢献したいと考えています。",
  ],
  principles: [
    {
      icon: "spec",
      title: "仕様とテストを先に決める",
      body: "実装の前に仕様とテストを決めます。AI適職診断ツールでは採点ロジックを仕様書とテストで固め、AIには説明文の生成だけを任せて出力を検証しました。面接実施の自動判定ツールでは「実施」の定義を先に決め、45件のテストケースで確認してから運用に乗せています。",
    },
    {
      icon: "security",
      title: "セキュリティを設計の段階から組み込む",
      body: "個人情報を扱う仕組みが多いため、データへのアクセス制限や秘密情報の管理を最初から設計に入れます。サービスアカウントの鍵を置かずにCloud Runから書き込む構成や、合言葉が漏れても行の追加しかできない設計にしています。",
    },
    {
      icon: "design",
      title: "デザインから実装・計測まで一貫して担当する",
      body: "Figmaでの設計から、Next.js・WordPressでの実装、公開後の計測と改善までを1人で対応できます。デザインと実装の受け渡しで起きる手戻りをなくせることが強みです。",
    },
    {
      icon: "ai",
      title: "生成AIを使って、品質を保ちながら速く作る",
      body: "Claude CodeやCodexを使って開発しています。仕様とテストを先に用意し、AIが書いたコードはテストとレビューで確かめてから取り込みます。",
    },
  ],
  skills: [
    {
      category: "フロントエンド",
      icon: "frontend",
      items: ["Next.js（App Router）", "React", "TypeScript", "Tailwind CSS", "React Hook Form", "Zod", "HTML / CSS / JavaScript"],
    },
    {
      category: "バックエンド・インフラ",
      icon: "backend",
      items: ["Firebase（App Hosting・Firestore・Cloud Functions・App Check）", "GCP（Cloud Run・Secret Manager・IAM）", "Node.js", "PHP", "WordPress", "Xserver"],
    },
    {
      category: "AI",
      icon: "ai",
      items: ["Vertex AI（Gemini）", "Claude Code", "Codex"],
    },
    {
      category: "業務自動化",
      icon: "automation",
      items: ["Google Apps Script（clasp）", "Admin SDK Reports API", "Calendar API", "Gmail API", "Sheets API"],
    },
    {
      category: "品質・CI/CD",
      icon: "quality",
      items: ["Vitest", "Firebase Emulator", "GitHub Actions", "GitHub Organizationの管理"],
    },
    {
      category: "デザイン・計測",
      icon: "design",
      items: ["Figma", "GA4", "GTM", "Meta コンバージョンAPI", "Meta広告", "TikTok広告"],
    },
  ],
  experienceYears: [
    { name: "GAS", years: "4年以上" },
    { name: "WordPress／PHP", years: "3年以上" },
    { name: "Next.js／TypeScript", years: "2年以上" },
  ],
} as const;
