import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import { COMMANDS, complete, findTone, run } from "@/lib/terminal";

const texts = (input: string) => run(input).lines.map((l) => l.text);

describe("ターミナルのコマンド", () => {
  it("help に、すべてのコマンドが並ぶ", () => {
    const help = texts("help").join("\n");
    for (const command of COMMANDS) expect(help).toContain(command.usage);
  });

  it("空の入力では何もしない", () => {
    expect(run("   ")).toEqual({ lines: [], actions: [] });
  });

  it("cd はセクションへ移動し、ないセクションはエラー", () => {
    expect(run("cd skills").actions).toContainEqual({ type: "goto", href: "/#skills" });
    expect(run("cd nowhere").lines[0].kind).toBe("err");
  });

  it("open は番号でも名前でも、名前の先頭だけでも事例を開く", () => {
    const first = projects[0];
    const href = `/projects/${first.slug}/`;
    expect(run(`open ${first.no}`).actions).toContainEqual({ type: "goto", href });
    expect(run(`open ${first.slug}`).actions).toContainEqual({ type: "goto", href });
    expect(run(`open ${first.slug.slice(0, 6)}`).actions).toContainEqual({ type: "goto", href });
    expect(run("open zzz").lines[0].kind).toBe("err");
  });

  it("ls works に、すべての事例が並ぶ", () => {
    const list = texts("ls works").join("\n");
    for (const project of projects) expect(list).toContain(project.slug);
  });

  it("wave は色の名前でもセクションの名前でも受け付ける", () => {
    expect(findTone("Mint")).toBe("profile");
    expect(findTone("skills")).toBe("skills");
    expect(run("wave mint").actions).toEqual([{ type: "wave", tone: "profile" }]);
    expect(run("wave").actions).toEqual([{ type: "wave" }]);
    expect(run("wave black").lines[0].kind).toBe("err");
  });

  it("zap の回数は 1〜5 に収める", () => {
    expect(run("zap").actions).toEqual([{ type: "zap", count: 1 }]);
    expect(run("zap 99").actions).toEqual([{ type: "zap", count: 5 }]);
  });

  it("知らないコマンドは command not found", () => {
    const [line] = run("foo").lines;
    expect(line.kind).toBe("err");
    expect(line.text).toContain("command not found");
  });

  it("history は、渡した履歴に番号を付けて出す", () => {
    expect(run("history", ["ls", "help"]).lines.map((l) => l.text.trim())).toEqual(["1  ls", "2  help"]);
  });
});

describe("Tab の補完", () => {
  it("候補が1つなら、最後まで補って空白を付ける", () => {
    expect(complete("who").value).toBe("whoami ");
    expect(complete("cd sk").value).toBe("cd skills ");
  });

  it("候補が複数なら、共通する先頭まで補って一覧を返す", () => {
    const { value, options } = complete("c");
    expect(options).toEqual(expect.arrayContaining(["cd", "cat", "contact", "clear"]));
    expect(value).toBe("c");
  });

  it("候補がなければ、そのまま", () => {
    expect(complete("xyz")).toEqual({ value: "xyz", options: [] });
  });
});
