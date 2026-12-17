import { describe, expect, it } from "vitest";
import { readableColor, techIcon } from "@/components/Icon";
import { profile } from "@/data/profile";

const CONCEPT_KEYS = ["career", "launch", "sites", "team", "spec", "security", "design", "ai", "network", "frontend", "backend", "automation", "quality", "compare"];
const resolves = (name: string) => CONCEPT_KEYS.includes(name) || techIcon(name) !== null;

describe("techIcon（技術の名前からロゴを選ぶ）", () => {
  it.each([
    ["Next.js（App Router）", "Next.js"],
    ["React Hook Form", "React Hook Form"],
    ["React", "React"],
    ["Firebase（App Hosting・Firestore・Cloud Functions・App Check）", "Firebase"],
    ["GCP（Cloud Run・Secret Manager・IAM）", "Google Cloud"],
    ["Vertex AI（Gemini）", "Google Gemini"],
    ["Google Apps Script（clasp）", "Google Apps Script"],
    ["GAS", "Google Apps Script"],
    ["GitHub Actions", "GitHub Actions"],
    ["GitHub Organizationの管理", "GitHub"],
    ["Meta広告", "Meta"],
    ["Meta コンバージョンAPI", "Meta"],
    ["Firestore", "Firebase"],
    ["Cloud Storage", "Google Cloud"],
  ])("%s → %s", (label, title) => {
    expect(techIcon(label)?.title).toBe(title);
  });

  it("英字の語の一部には一致しない・知らない名前は null", () => {
    expect(techIcon("Xserver")).toBeNull();
    expect(techIcon("Vegas")).toBeNull();
  });
});

describe("プロフィールのアイコン", () => {
  it("得意分野・進め方・スキルの分類・実績の数字のアイコンが、すべて見つかる", () => {
    const names = [
      ...profile.stats.map((s) => s.icon),
      ...profile.strengths.map((s) => s.icon),
      ...profile.principles.map((p) => p.icon),
      ...profile.skills.map((g) => g.icon),
      ...profile.experienceYears.map((y) => y.name),
    ];
    for (const name of names) expect(resolves(name), name).toBe(true);
  });
});

describe("readableColor（明るすぎるブランド色を暗くする）", () => {
  it("暗い色はそのまま、明るい色は暗くする", () => {
    expect(readableColor("000000")).toBe("#000000");
    const light = readableColor("F7DF1E");
    expect(light).not.toBe("#F7DF1E");
    expect(parseInt(light.slice(1, 3), 16)).toBeLessThan(0xf7);
  });
});
