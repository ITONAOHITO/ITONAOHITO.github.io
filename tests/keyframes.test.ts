import { describe, expect, it } from "vitest";
import { BAND_ASPECT, BAND_COPIES, BAND_FILL, bandSize } from "@/lib/scene/bands";
import { projects } from "@/data/projects";
import {
  FIRST_WORK_FRAME as F,
  SHAPES,
  damp,
  detailKeyframes,
  homeAnchors,
  homeKeyframes,
  isShape,
  layoutFor,
  nearestTone,
  nextTone,
  sectionProgress,
  shapeWeights,
  stateAt,
  TONE_ORDER,
  backgroundVars,
  toneColors,
  toneCss,
  topTwo,
  SECTION_LEAVE,
  TITLE_ARRIVE,
  type ShapeName,
} from "@/lib/scene/keyframes";

describe("sectionProgress", () => {
  const centers = [400, 1400, 2600];

  it("最初のセクションの中心より上は0、最後の中心より下は最後の番号", () => {
    expect(sectionProgress(centers, 0)).toBe(0);
    expect(sectionProgress(centers, 9999)).toBe(2);
  });

  it("中心と中心の間は小数で返す", () => {
    expect(sectionProgress(centers, 900)).toBeCloseTo(0.5);
    expect(sectionProgress(centers, 2000)).toBeCloseTo(1.5);
  });

  it("セクションがないときは0", () => {
    expect(sectionProgress([], 500)).toBe(0);
  });
});

const WORKS: ShapeName[] = projects.map((p) => p.shape);
const sum = (w: number[]) => w.reduce((a, b) => a + b, 0);
const shapeOf = (w: number[]) => SHAPES[w.indexOf(Math.max(...w))];

describe("stateAt（トップページ）", () => {
  it.each(["wide", "narrow"] as const)("%s：どの位置でも形の重みの合計が1になる", (layout) => {
    const frames = homeKeyframes(layout, WORKS);
    for (let p = 0; p <= frames.length - 1; p += 0.1) expect(sum(stateAt(p, frames).weights)).toBeCloseTo(1);
  });

  it("セクションごとに、内容に合った形になる", () => {
    const frames = homeKeyframes("wide", WORKS);
    const n = WORKS.length;
    expect(shapeOf(stateAt(0, frames).weights)).toBe("hand");
    expect(shapeOf(stateAt(F + n, frames).weights)).toBe("brush");
    expect(shapeOf(stateAt(F + n + 1, frames).weights)).toBe("helix");
    expect(shapeOf(stateAt(F + n + 2, frames).weights)).toBe("infinity");
    expect(shapeOf(stateAt(F + n + 3, frames).weights)).toBe("stack");
    expect(shapeOf(stateAt(F + n + 4, frames).weights)).toBe("torus");
  });

  it("ページの一番下では、輪のまま上へ寄り、下のリンクと重ならない", () => {
    const frames = homeKeyframes("wide", WORKS);
    const n = WORKS.length;
    const contact = stateAt(F + n + 4, frames);
    const end = stateAt(F + n + 5, frames);
    expect(frames).toHaveLength(F + n + 6);
    expect(shapeOf(end.weights)).toBe("torus");
    expect(end.y).toBeGreaterThan(contact.y);
  });

  it("実績では、正面に来た帯の事例の形になる", () => {
    const frames = homeKeyframes("wide", WORKS);
    WORKS.forEach((shape, i) => expect(shapeOf(stateAt(F + i, frames).weights)).toBe(shape));
  });

  it("実績の見出しでは、見出しを避けて下に小さく沈み、最初の帯の形になり始める", () => {
    const frames = homeKeyframes("wide", WORKS);
    const [top, head, firstBand] = [0, 1, F].map((p) => stateAt(p, frames));
    expect(head.y).toBeLessThan(top.y);
    expect(head.scale).toBeLessThan(firstBand.scale);
    expect(shapeOf(head.weights)).toBe(WORKS[0]);
  });
});

describe("detailKeyframes（事例の詳細ページ）", () => {
  it("その事例の形のまま、読み進めると小さく薄くなる", () => {
    const [hero, reading] = detailKeyframes("wide", "shield");
    expect(shapeOf(hero.weights)).toBe("shield");
    expect(shapeOf(reading.weights)).toBe("shield");
    expect(reading.opacity).toBeLessThan(hero.opacity);
  });
});

describe("事例の形", () => {
  it("すべての事例に、別々の形が決まっている", () => {
    for (const shape of WORKS) expect(isShape(shape)).toBe(true);
    expect(new Set(WORKS).size).toBe(WORKS.length);
  });
});

describe("damp", () => {
  it("時間がたつほど目標に近づき、行き過ぎない", () => {
    const frames = homeKeyframes("wide", WORKS);
    const from = stateAt(0, frames);
    const to = stateAt(F + WORKS.length, frames);
    const short = damp(from, to, 0.016);
    const long = damp(from, to, 2);
    expect(Math.abs(long.x - to.x)).toBeLessThan(Math.abs(short.x - to.x));
    expect(long.x).toBeGreaterThanOrEqual(Math.min(from.x, to.x));
  });
});

describe("topTwo（シェーダーに渡す2つの形）", () => {
  it("重みの大きい2つと、その混ぜ具合を返す", () => {
    const w = shapeWeights("knot").map((v, i) => (i === SHAPES.indexOf("helix") ? 0.3 : v * 0.7));
    const t = topTwo(w);
    expect(SHAPES[t.a]).toBe("knot");
    expect(SHAPES[t.b]).toBe("helix");
    expect(t.mix).toBeCloseTo(0.3);
  });

  it("1つの形だけのときは、混ぜない", () => {
    const t = topTwo(shapeWeights("gear"));
    expect(SHAPES[t.a]).toBe("gear");
    expect(t.mix).toBe(0);
  });
});

describe("layoutFor", () => {
  it("横長の広い画面だけ wide", () => {
    expect(layoutFor(1440, 900)).toBe("wide");
    expect(layoutFor(375, 812)).toBe("narrow");
    expect(layoutFor(800, 600)).toBe("narrow");
  });
});

describe("色の並び（長押しの波紋で塗り替える色）", () => {
  it("どの色も、自分の色にいちばん近いと判定される", () => {
    for (const name of TONE_ORDER) expect(nearestTone(toneColors(name))).toBe(name);
  });

  it("次の色は並びの順に進み、最後の次は最初に戻る", () => {
    expect(nextTone("top")).toBe("works");
    expect(nextTone(TONE_ORDER[TONE_ORDER.length - 1])).toBe(TONE_ORDER[0]);
  });

  it("背景の変数は、CSS の rgb() の形で5つ", () => {
    const vars = backgroundVars(toneColors("profile"));
    expect(vars.map(([name]) => name)).toEqual(["--bg-1", "--bg-2", "--bg-3", "--glow-1", "--glow-2"]);
    for (const [, value] of vars) expect(value).toMatch(/^rgb\(\d+ \d+ \d+\)$/);
  });
});

describe("sectionProgress（範囲で渡したセクション）", () => {
  // 2番目のセクション（実績）は、1000〜3000の間ずっと同じ状態を保つ
  const anchors = [400, [1000, 3000] as const, 3600];

  it("範囲の中では、そのセクションの番号のまま", () => {
    expect(sectionProgress(anchors, 1000)).toBe(1);
    expect(sectionProgress(anchors, 2000)).toBe(1);
    expect(sectionProgress(anchors, 3000)).toBe(1);
  });

  it("範囲の前後では、となりのセクションへ少しずつ進む", () => {
    expect(sectionProgress(anchors, 700)).toBeCloseTo(0.5);
    expect(sectionProgress(anchors, 3300)).toBeCloseTo(1.5);
    expect(sectionProgress(anchors, 9999)).toBe(2);
  });
});

describe("bandSize（実績の帯の大きさ）", () => {
  it.each([195, 300, 360])(
    "スロットの高さ %spx：1周の長さが、文字の画像を伸び縮みさせずにちょうど並べた長さになる",
    (slot) => {
      const { height, radius } = bandSize(slot);
      expect(height).toBeCloseTo(slot * BAND_FILL);
      expect(2 * Math.PI * radius).toBeCloseTo(height * BAND_ASPECT * BAND_COPIES);
    },
  );
});

describe("色（背景と立体）", () => {
  const frames = homeKeyframes("wide", WORKS);
  const n = WORKS.length;
  const bg = (p: number) => toneCss(stateAt(p, frames).colors, "bg3");

  it("セクションごとに背景の色が変わる", () => {
    const colors = [bg(0), bg(F), bg(F + n), bg(F + n + 1), bg(F + n + 2), bg(F + n + 3), bg(F + n + 4)];
    expect(new Set(colors).size).toBe(colors.length);
    expect(toneCss(stateAt(0, frames).colors, "bg1")).toBe("rgb(246 248 253)");
  });

  it("セクションの間では、となりの色へ少しずつ変わる", () => {
    const at = (p: number) => stateAt(p, frames).colors[0];
    const a = at(F + n - 1);
    const b = at(F + n);
    const mid = at(F + n - 0.5);
    expect(mid).toBeGreaterThanOrEqual(Math.min(a, b));
    expect(mid).toBeLessThanOrEqual(Math.max(a, b));
  });

  it("事例の帯と詳細ページで、立体の色合いが同じ", () => {
    WORKS.forEach((shape, i) => expect(stateAt(F + i, frames).hue).toBeCloseTo(detailKeyframes("wide", shape)[0].hue));
  });
});

describe("homeAnchors（形が変わる位置）", () => {
  // 1画面 900px。最初の画面 0〜900、実績 900〜6000、そのあとに4つのセクションとお問い合わせ
  const viewport = 900;
  const sections = [
    { titleTop: 6200, bottom: 8000 },
    { titleTop: 8200, bottom: 9400 },
    { titleTop: 9600, bottom: 10800 },
    { titleTop: 11000, bottom: 12000 },
  ];
  const measure = {
    viewport,
    hero: { center: 450, bottom: 900 },
    works: { titleTop: 1100, headCenter: 1300, bottom: 6000 },
    bands: WORKS.map((_, i) => ({ center: 1800 + i * 560, hold: 50 })),
    sections,
    contact: { titleTop: 12200, center: 12800 },
    pageEnd: 13200,
  };
  const anchors = homeAnchors(measure);
  const frames = homeKeyframes("wide", WORKS);
  /** 見出しの上端・セクションの下端が、画面の高さ y（0〜1）にあるときの進み具合 */
  const progressWhen = (edge: number, y: number) => sectionProgress(anchors, edge - y * viewport + viewport / 2);

  it("状態の数と基準の数が同じで、基準は上から順に並ぶ", () => {
    expect(anchors).toHaveLength(frames.length);
    const flat = anchors.flatMap((a) => (typeof a === "number" ? [a] : [a[0], a[1]]));
    flat.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(flat[i]));
  });

  it("見出しが画面に来たときには、そのセクションの形に変わり終えている", () => {
    const n = WORKS.length;
    sections.forEach((s, i) => {
      expect(progressWhen(s.titleTop, TITLE_ARRIVE)).toBe(F + n + i);
      // 見出しがもっと上へ来ても、形はそのまま
      expect(progressWhen(s.titleTop, 0.3)).toBe(F + n + i);
    });
    expect(progressWhen(measure.contact.titleTop, TITLE_ARRIVE)).toBe(F + n + 4);
    expect(progressWhen(measure.works.titleTop, TITLE_ARRIVE)).toBe(1);
  });

  it("セクションの終わりが見えるまでは形を止め、そこから次のセクションの見出しまでの間に変わる", () => {
    const n = WORKS.length;
    sections.forEach((s, i) => {
      // 終わりが見える直前までは、そのセクションの形のまま
      expect(progressWhen(s.bottom, SECTION_LEAVE + 0.05)).toBe(F + n + i);
      // 終わりと次の見出しの間では、変わっている途中
      const between = progressWhen(s.bottom, SECTION_LEAVE - 0.1);
      expect(between).toBeGreaterThan(F + n + i);
      expect(between).toBeLessThan(F + n + i + 1);
    });
  });

  it("最後の帯の形は、帯が中央を過ぎるまで保ち、デザインの見出しまでに絵筆になる", () => {
    const n = WORKS.length;
    const last = measure.bands[n - 1];
    expect(sectionProgress(anchors, last.center + last.hold)).toBe(F + n - 1);
    expect(sectionProgress(anchors, last.center + last.hold + 40)).toBeGreaterThan(F + n - 1);
    expect(shapeOf(stateAt(progressWhen(sections[0].titleTop, TITLE_ARRIVE), frames).weights)).toBe("brush");
  });
});
