// ポートフォリオの「お問い合わせ」フォームの送り先。
// 送られた内容をこのスプレッドシートに1行ずつ記録し、持ち主のGmailに通知する。
// ウェブアプリとして公開する（appsscript.json の webapp：持ち主の権限で実行、だれでも送信できる）。
// 公開のURLはだれでも呼べるので、ロボット対策・回数の上限・入力の検査を、この中で行う。

const SHEET_NAME = "お問い合わせ";
const HEADERS = ["受付日時", "お名前", "会社名", "メールアドレス", "お問い合わせ内容", "送信元ページ"];
const LIMITS = { name: 100, company: 100, email: 254, message: 4000, page: 200 };
/**
 * 受け付ける件数の上限（いたずらで大量に送られたときの対策）。
 * 回数を覚えておくキャッシュは最長6時間しか持てないので、1日の上限の代わりに6時間ごとに区切る（1日に最大80件）。
 */
const WINDOWS = [
  { name: "minute", seconds: 60, max: 10 },
  { name: "quarter-day", seconds: 6 * 60 * 60, max: 20 },
];
/** メールを送れる残りの数がこれ以下なら、通知を送らない（同じアカウントのほかの用途のために残す） */
const MAIL_RESERVE = 10;

function doPost(e) {
  const p = (e && e.parameter) || {};
  // 人には見えない欄（website）に入力があれば、ロボットとみなす。記録はせず、成功したように返す
  if (p.website) return json_({ ok: true });

  const data = {
    name: clean_(p.name, LIMITS.name, false),
    company: clean_(p.company, LIMITS.company, false),
    email: clean_(p.email, LIMITS.email, false),
    message: clean_(p.message, LIMITS.message, true),
    page: clean_(p.page, LIMITS.page, false),
  };
  if (!data.name || !data.email || !data.message) return json_({ ok: false, error: "missing" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return json_({ ok: false, error: "email" });

  // 回数の確認と記録は、同時に届いた送信と数え違えないよう、ロックの中で行う
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!take_()) return json_({ ok: false, error: "busy" });
    sheet_().appendRow([new Date(), data.name, data.company, data.email, data.message, data.page].map(safe_));
  } finally {
    lock.releaseLock();
  }
  try {
    notify_(data);
  } catch (err) {
    // 通知に失敗しても、記録はできているので成功として返す
    console.error(err);
  }
  return json_({ ok: true });
}

/** 最初に1回、エディタで実行する：記録用のシートを作り、必要な権限を許可する */
function setup() {
  sheet_();
  console.log("準備ができました。通知先：" + Session.getEffectiveUser().getEmail());
}

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function notify_(data) {
  const to = Session.getEffectiveUser().getEmail();
  if (!to || MailApp.getRemainingDailyQuota() <= MAIL_RESERVE) return;
  const body = [
    "ポートフォリオのフォームから、お問い合わせがありました。",
    "",
    "お名前：" + data.name,
    "会社名：" + (data.company || "（なし）"),
    "メールアドレス：" + data.email,
    "送信元ページ：" + (data.page || "（不明）"),
    "",
    data.message,
    "",
    "記録：" + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
  ].join("\n");
  MailApp.sendEmail({
    to: to,
    subject: "【ポートフォリオ】お問い合わせ：" + data.name + " さま",
    body: body,
    replyTo: data.email,
    name: "ポートフォリオ お問い合わせ",
  });
}

/** 制御文字を取り除き、長さをそろえる。1行の欄は改行も取り除く */
function clean_(value, max, multiline) {
  let text = String(value == null ? "" : value);
  text = multiline ? text.replace(/\r\n?/g, "\n") : text.replace(/[\r\n]+/g, " ");
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

/** スプレッドシートで数式として実行されないよう、= + - @ などで始まる値の先頭に ' を付ける */
function safe_(value) {
  return typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
}

/** どの区切りでも上限に届いていなければ、1件数えて true を返す */
function take_() {
  const cache = CacheService.getScriptCache();
  const now = Math.floor(Date.now() / 1000);
  const keys = WINDOWS.map((w) => w.name + "-" + Math.floor(now / w.seconds));
  const counts = keys.map((key) => Number(cache.get(key) || 0));
  if (WINDOWS.some((w, i) => counts[i] >= w.max)) return false;
  // キャッシュに置ける時間は最長6時間（21600秒）
  WINDOWS.forEach((w, i) => cache.put(keys[i], String(counts[i] + 1), Math.min(w.seconds * 2, 21600)));
  return true;
}

function json_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
