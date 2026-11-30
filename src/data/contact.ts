/**
 * お問い合わせの送り先（Google Apps Script のウェブアプリのURL。gas/contact を公開したもの）。
 * URLはリポジトリに書かず、ビルドするときに環境変数 NEXT_PUBLIC_CONTACT_ENDPOINT から読む。
 * 手元では .env.local に、GitHub Actions ではリポジトリの Secrets（CONTACT_ENDPOINT）に置く。
 * 空のあいだは、フォームを「準備中」にする。
 */
export const CONTACT_ENDPOINT: string =
  process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? "";
