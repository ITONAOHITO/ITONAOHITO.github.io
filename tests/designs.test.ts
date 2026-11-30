import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { designs } from "@/data/designs";
import { projects } from "@/data/projects";

const publicPath = (src: string) => join(__dirname, "../public", src);

describe("デザインの作品（Designs）", () => {
  it("どの作品にも画面があり、画像のファイルがそろっている", () => {
    for (const design of designs) {
      expect(design.shots.length, design.slug).toBeGreaterThan(0);
      for (const shot of design.shots) {
        expect(existsSync(publicPath(shot.preview.src)), shot.preview.src).toBe(true);
        for (const chunk of shot.chunks) expect(existsSync(publicPath(chunk.src)), chunk.src).toBe(true);
        // 切った画像の高さを足すと、画面全体の高さになる
        expect(shot.chunks.reduce((sum, c) => sum + c.height, 0)).toBeCloseTo(shot.height, -1);
      }
    }
  });

  it("作品の名前（slug）が重ならない", () => {
    expect(new Set(designs.map((d) => d.slug)).size).toBe(designs.length);
  });

  it("開発の事例へのリンクは、あるページだけを指す", () => {
    for (const design of designs.filter((d) => d.caseSlug)) {
      expect(projects.some((p) => p.slug === design.caseSlug)).toBe(true);
    }
  });
});
