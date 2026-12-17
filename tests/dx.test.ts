import { describe, expect, it } from "vitest";
import { techIcon } from "@/components/Icon";
import { dxCases, dxProfile, dxWorks } from "@/data/dx";
import { projects } from "@/data/projects";
import { baseOf, caseNumber, withBase } from "@/lib/site";

const CONCEPT_KEYS = ["career", "launch", "sites", "team", "spec", "security", "design", "ai", "network", "frontend", "backend", "automation", "quality", "compare"];
const resolves = (name: string) => CONCEPT_KEYS.includes(name) || techIcon(name) !== null;

describe("DX向けのページ（/dx/）のデータ", () => {
  it("すべての事例を1回ずつ載せる", () => {
    expect(dxCases.map((c) => c.slug).sort()).toEqual(projects.map((p) => p.slug).sort());
  });

  it("業務改善・IT導入 → 生成AIの活用 → Web・マーケティングの順に並ぶ", () => {
    const order = ["業務改善・IT導入", "生成AIの活用", "Web・マーケティング"];
    const ranks = dxCases.map((c) => order.indexOf(c.category));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it("番号は並びの順につけ直す", () => {
    expect(dxWorks.map((w) => w.no)).toEqual(dxWorks.map((_, i) => i + 1));
    expect(caseNumber("/dx", dxWorks[0].slug)).toBe(1);
    expect(caseNumber("", "ai-career-diagnosis")).toBe(1);
  });

  it("帯に出す言葉は4つまで", () => {
    for (const c of dxCases) expect(c.tags.length).toBeLessThanOrEqual(4);
  });

  it("アイコンがすべて見つかる", () => {
    const names = [
      ...dxProfile.stats.map((s) => s.icon),
      ...dxProfile.strengths.map((s) => s.icon),
      ...dxProfile.principles.map((p) => p.icon),
      ...dxProfile.skills.map((g) => g.icon),
    ];
    for (const name of names) expect(resolves(name), name).toBe(true);
  });

  it("仮の印・URL・メールアドレスを本文に書いていない", () => {
    const text = JSON.stringify({ dxProfile, dxCases });
    expect(text).not.toMatch(/【(仮|要)/);
    expect(text).not.toMatch(/https?:\/\//);
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });
});

describe("入口（トップかDX向けか）", () => {
  it("/dx の下だけを DX向けとみなす", () => {
    expect(baseOf("/")).toBe("");
    expect(baseOf("/projects/websites/")).toBe("");
    expect(baseOf("/dx")).toBe("/dx");
    expect(baseOf("/dx/projects/websites/")).toBe("/dx");
    expect(baseOf("/dxyz")).toBe("");
  });

  it("サイト内のリンクに入口をつける", () => {
    expect(withBase("", "/#works")).toBe("/#works");
    expect(withBase("/dx", "/#works")).toBe("/dx/#works");
    expect(withBase("/dx", "/projects/websites/")).toBe("/dx/projects/websites/");
    expect(withBase("/dx", "#contact")).toBe("#contact");
  });
});
