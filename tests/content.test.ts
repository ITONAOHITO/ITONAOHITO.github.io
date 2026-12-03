import { describe, expect, it } from "vitest";
import { profile } from "@/data/profile";
import { ART_SLUGS } from "@/components/ProjectArt";
import { PHASES, projects } from "@/data/projects";
import { compareYearMonth, formatDuration, monthsInclusive } from "@/lib/period";

// スキルシートの「期間」欄と同じになるかを確かめる
const durationsOnSkillSheet: Record<string, string> = {
  "ai-career-diagnosis": "3ヶ月",
  // スキルシートにはまだない事例。開発の記録（2025年10月〜2026年11月）から
  "resume-app": "1年2ヶ月",
  "form-relay-gcp": "3ヶ月",
  "referral-crm": "2年2ヶ月",
  "recruit-ads": "1年6ヶ月",
  "internal-systems": "4年6ヶ月",
  websites: "3年2ヶ月",
  "pc-replacement": "1年5ヶ月",
};

describe("実績データ", () => {
  it("slug と番号が重複していない", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    expect(projects.map((p) => p.no)).toEqual(projects.map((_, i) => i + 1));
  });

  it.each(projects.map((p) => [p.slug, p] as const))("%s の期間がスキルシートと一致する", (slug, project) => {
    expect(compareYearMonth(project.start, project.end)).toBeLessThanOrEqual(0);
    expect(formatDuration(monthsInclusive(project.start, project.end))).toBe(durationsOnSkillSheet[slug]);
  });

  it("英字の見出しは大文字の英数字と記号だけ（縦長の英字フォントで表示できる文字）", () => {
    for (const project of projects) expect(project.titleEn).toMatch(/^[A-Z0-9 &,.'-]+$/);
  });

  it("すべての実績にカードの絵がある", () => {
    expect([...ART_SLUGS].sort()).toEqual(projects.map((p) => p.slug).sort());
  });

  it("実績の数字は、元の表記（スキルシート）と同じになる", () => {
    expect(profile.stats.map((s) => `${s.prefix}${s.num}${s.unit}`)).toEqual(["5年10ヶ月", "約2か月", "30本以上", "5人"]);
  });

  it("担当工程はスキルシートの工程名だけを使う", () => {
    for (const project of projects) {
      expect(project.phases.length).toBeGreaterThan(0);
      for (const phase of project.phases) expect(PHASES).toContain(phase);
    }
  });
});

describe("公開前のチェック", () => {
  const text = JSON.stringify({ profile, projects });

  it("仮の数字や記入待ちの印が残っていない", () => {
    expect(text).not.toMatch(/【(仮|要)/);
  });

  it("URLやメールアドレスを本文に書いていない（リンクは profile の決まった項目だけ）", () => {
    const body = JSON.stringify({ ...profile, github: "", repository: "", projects });
    expect(body).not.toMatch(/https?:\/\//);
    expect(body).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });
});
