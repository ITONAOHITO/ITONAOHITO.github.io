import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DESIGN_STEPS, designs } from "@/data/designs";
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

  it("担当した工程が1つ以上あり、作業の順に並んでいる", () => {
    for (const design of designs) {
      expect(design.scope.length, design.slug).toBeGreaterThan(0);
      const order = design.scope.map((step) => DESIGN_STEPS.indexOf(step));
      expect(order, design.slug).toEqual([...order].sort((a, b) => a - b));
    }
  });

  it("作品の名前（slug）が重ならない", () => {
    expect(new Set(designs.map((d) => d.slug)).size).toBe(designs.length);
  });

  it("事例のページへのリンクは、あるページだけを指す", () => {
    for (const design of designs.filter((d) => d.caseSlug)) {
      expect(projects.some((p) => p.slug === design.caseSlug)).toBe(true);
    }
  });

  it("事例の成果から見せる作品は、ある作品だけを指し、その作品も事例を指し返す", () => {
    for (const project of projects) {
      for (const result of project.results) {
        if (typeof result === "string") continue;
        const design = designs.find((d) => d.slug === result.design);
        expect(design, result.design).toBeDefined();
        expect(design?.caseSlug, result.design).toBe(project.slug);
      }
    }
  });
});
