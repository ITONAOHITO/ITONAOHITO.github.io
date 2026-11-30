import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

// gas/contact/Code.js（Google Apps Script）を、Google のサービスを偽物に差し替えて動かす。
// 時計（clock.now）とメールの残り枠（mailQuota.left）は、テストの中で動かせる
function load() {
  const clock = { now: Date.UTC(2026, 0, 1) };
  const mailQuota = { left: 100 };
  const rows: unknown[][] = [];
  const mails: { to: string; subject: string; replyTo: string }[] = [];
  const cache = new Map<string, string>();
  const sheet = { appendRow: (row: unknown[]) => rows.push(row), setFrozenRows: () => {} };
  const context: Record<string, unknown> = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: () => sheet,
        insertSheet: () => sheet,
        getUrl: () => "https://docs.google.com/spreadsheets/d/test",
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cache.get(k) ?? null,
        put: (k: string, v: string) => cache.set(k, v),
      }),
    },
    Session: { getEffectiveUser: () => ({ getEmail: () => "owner@example.com" }) },
    MailApp: {
      sendEmail: (m: { to: string; subject: string; replyTo: string }) => mails.push(m),
      getRemainingDailyQuota: () => mailQuota.left,
    },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (text: string) => ({ setMimeType: () => JSON.parse(text) }),
    },
    Date: class extends Date {
      static now() {
        return clock.now;
      }
    },
    console,
  };
  runInNewContext(readFileSync(join(__dirname, "../gas/contact/Code.js"), "utf8"), context);
  const doPost = context.doPost as (e: { parameter: Record<string, string> }) => { ok: boolean; error?: string };
  return { doPost, rows, mails, clock, mailQuota };
}

const valid = { name: "山田 太郎", company: "", email: "taro@example.com", message: "ご相談です", page: "/" };

describe("お問い合わせの送り先（gas/contact）", () => {
  it("正しい内容は1行記録し、持ち主に通知する（返信先は送り主）", () => {
    const { doPost, rows, mails } = load();
    expect(doPost({ parameter: valid })).toEqual({ ok: true });
    expect(rows).toHaveLength(1);
    expect(rows[0].slice(1)).toEqual(["山田 太郎", "", "taro@example.com", "ご相談です", "/"]);
    expect(mails[0]).toMatchObject({ to: "owner@example.com", replyTo: "taro@example.com" });
  });

  it("見えない欄に入力があれば（ロボット）、記録しないが成功を返す", () => {
    const { doPost, rows } = load();
    expect(doPost({ parameter: { ...valid, website: "spam" } })).toEqual({ ok: true });
    expect(rows).toHaveLength(0);
  });

  it("必須の欄がない・メールアドレスの形式が違うときは記録しない", () => {
    const { doPost, rows } = load();
    expect(doPost({ parameter: { ...valid, message: " " } }).error).toBe("missing");
    expect(doPost({ parameter: { ...valid, email: "not-an-email" } }).error).toBe("email");
    expect(rows).toHaveLength(0);
  });

  it("スプレッドシートで数式として実行されないよう、= などで始まる値の先頭に ' を付ける", () => {
    const { doPost, rows } = load();
    doPost({ parameter: { ...valid, name: '=IMPORTXML("x")', message: "+1 で相談" } });
    expect(rows[0][1]).toBe('\'=IMPORTXML("x")');
    expect(rows[0][4]).toBe("'+1 で相談");
  });

  it("1行の欄の改行と制御文字を取り除き、長すぎる入力は切る", () => {
    const { doPost, rows } = load();
    doPost({ parameter: { ...valid, name: "山田\n太郎\u0007", message: "a".repeat(5000) } });
    expect(rows[0][1]).toBe("山田 太郎");
    expect((rows[0][4] as string).length).toBe(4000);
  });

  it("1分あたりの上限を超えたら受け付けない", () => {
    const { doPost, rows } = load();
    for (let i = 0; i < 10; i++) expect(doPost({ parameter: valid }).ok).toBe(true);
    expect(doPost({ parameter: valid }).error).toBe("busy");
    expect(rows).toHaveLength(10);
  });

  it("6時間あたりの上限（20件）を超えたら、分が変わっても受け付けず、次の6時間でまた受け付ける", () => {
    const { doPost, rows, clock } = load();
    for (let i = 0; i < 20; i++) {
      expect(doPost({ parameter: valid }).ok).toBe(true);
      clock.now += 61 * 1000; // 1分あたりの上限にかからないよう、1件ずつ分をずらす
    }
    expect(doPost({ parameter: valid }).error).toBe("busy");
    clock.now += 6 * 60 * 60 * 1000;
    expect(doPost({ parameter: valid }).ok).toBe(true);
    expect(rows).toHaveLength(21);
  });

  it("メールの残り枠が少ないときは、記録だけして通知は送らない", () => {
    const { doPost, rows, mails, mailQuota } = load();
    mailQuota.left = 10;
    expect(doPost({ parameter: valid })).toEqual({ ok: true });
    expect(rows).toHaveLength(1);
    expect(mails).toHaveLength(0);
  });
});
