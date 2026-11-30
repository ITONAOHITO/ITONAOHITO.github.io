/**
 * public/ に置いたファイルの URL。プロジェクトサイト（/portfolio など）で公開するときは、ベースパスを前に付ける。
 * next.config.ts の basePath と同じ環境変数を使う。
 */
export function asset(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
