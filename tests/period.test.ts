import { describe, expect, it } from "vitest";
import { formatDuration, formatPeriod, monthsInclusive } from "@/lib/period";

describe("monthsInclusive", () => {
  it("開始月と終了月を両方数える", () => {
    expect(monthsInclusive({ year: 2026, month: 9 }, { year: 2026, month: 11 })).toBe(3);
    expect(monthsInclusive({ year: 2024, month: 10 }, { year: 2026, month: 11 })).toBe(26);
  });
});

describe("formatDuration", () => {
  it.each([
    [3, "3ヶ月"],
    [12, "1年"],
    [19, "1年7ヶ月"],
    [26, "2年2ヶ月"],
    [54, "4年6ヶ月"],
  ])("%iヶ月 → %s", (months, expected) => {
    expect(formatDuration(months)).toBe(expected);
  });
});

describe("formatPeriod", () => {
  it("年月を日本語で表示する", () => {
    expect(formatPeriod({ year: 2022, month: 3 }, { year: 2023, month: 9 })).toBe("2022年3月 – 2023年9月");
  });
});
