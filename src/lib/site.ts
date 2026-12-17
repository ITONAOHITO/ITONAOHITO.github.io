import { DX_BASE, dxWorks } from "@/data/dx";
import { projects } from "@/data/projects";

/** 今のページがどちらの入口の中か。DX向けのページ（/dx/ の下）なら "/dx"、それ以外は ""（トップ） */
export type SiteBase = "" | typeof DX_BASE;

export function baseOf(pathname: string): SiteBase {
  return /^\/dx(\/|$)/.test(pathname) ? DX_BASE : "";
}

/** "/" から始まるサイト内のリンクを、今の入口の下のリンクにする（"/#works" → "/dx/#works"） */
export function withBase(base: SiteBase, href: string): string {
  return base && href.startsWith("/") ? `${base}${href}` : href;
}

/** その入口での事例の番号（DX向けのページでは並びが変わるので、番号もつけ直す） */
export function caseNumber(base: SiteBase, slug: string): number | undefined {
  return base ? dxWorks.find((w) => w.slug === slug)?.no : projects.find((p) => p.slug === slug)?.no;
}
