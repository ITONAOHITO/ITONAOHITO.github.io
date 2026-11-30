import { describe, expect, it } from "vitest";
import { boltBranches, boltPoints, depthFor, scrambleText, seeded, toPath } from "@/lib/electric/bolt";

describe("稲妻の線（中点変位法）", () => {
  it("始点と終点はそのままで、点の数は 2^depth + 1", () => {
    const points = boltPoints([0, 50], [400, 50], 40, 5, seeded(1));
    expect(points).toHaveLength(2 ** 5 + 1);
    expect(points[0]).toEqual([0, 50]);
    expect(points[points.length - 1]).toEqual([400, 50]);
  });

  it("ずらす幅は毎回半分になるので、線から spread の2倍より離れない", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const points = boltPoints([0, 0], [600, 0], 50, 7, seeded(seed));
      for (const [, y] of points) expect(Math.abs(y)).toBeLessThan(100);
    }
  });

  it("同じ seed なら同じ形、違う seed なら違う形", () => {
    const a = toPath(boltPoints([0, 0], [300, 0], 30, 4, seeded(7)));
    expect(toPath(boltPoints([0, 0], [300, 0], 30, 4, seeded(7)))).toBe(a);
    expect(toPath(boltPoints([0, 0], [300, 0], 30, 4, seeded(8)))).not.toBe(a);
  });

  it("枝は本流の途中の点から出る", () => {
    const main = boltPoints([0, 0], [500, 0], 40, 6, seeded(3));
    const branches = boltBranches(main, 3, seeded(4));
    expect(branches).toHaveLength(3);
    for (const branch of branches) {
      expect(branch.start).toBeGreaterThan(0);
      expect(branch.start).toBeLessThan(main.length - 1);
      expect(branch.points[0]).toEqual(main[branch.start]);
    }
  });

  it("細かさは、長い線ほど増える（3〜8回）", () => {
    expect(depthFor(10)).toBe(3);
    expect(depthFor(400)).toBeGreaterThan(depthFor(100));
    expect(depthFor(100000)).toBe(8);
  });

  it("path の d は M で始まり、点の数だけ並ぶ", () => {
    const d = toPath([
      [0, 0],
      [10.25, 5],
      [20, 0],
    ]);
    expect(d).toBe("M0.0 0.0L10.3 5.0L20.0 0.0");
  });
});

describe("文字を崩して戻す（scrambleText）", () => {
  it("最後は元の文字に戻る", () => {
    expect(scrambleText("[ 02 ]", 1)).toBe("[ 02 ]");
  });

  it("途中でも長さは同じで、括弧・空白・日本語はそのまま", () => {
    const text = "[ D01 ] 採用サイト";
    const mid = scrambleText(text, 0, seeded(2));
    expect([...mid]).toHaveLength([...text].length);
    expect(mid.startsWith("[ ")).toBe(true);
    expect(mid.endsWith("] 採用サイト")).toBe(true);
  });

  it("左から順に元の文字へ戻る", () => {
    const text = "ABCDEFGHIJ";
    const random = () => 0.999; // いつも最後の記号を選ぶ（元の文字と重ならない）
    const early = scrambleText(text, 0.5, random);
    const late = scrambleText(text, 0.9, random);
    const settled = (s: string) => [...s].filter((c, i) => c === text[i]).length;
    expect(settled(late)).toBeGreaterThan(settled(early));
    expect(early[0]).toBe("A");
  });
});
