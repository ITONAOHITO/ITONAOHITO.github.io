"use client";

import { useState, type FormEvent } from "react";
import { CONTACT_ENDPOINT } from "@/data/contact";

type Status = "idle" | "sending" | "sent" | "error";

/** 送り先（gas/contact/Code.js）が返すエラーの意味 */
const ERRORS: Record<string, string> = {
  missing: "お名前・メールアドレス・お問い合わせ内容を入力してください。",
  email: "メールアドレスの形式を確かめてください。",
  busy: "ただいま混み合っています。少し時間をおいて、もう一度お送りください。",
};
const FALLBACK_ERROR = "送信できませんでした。時間をおいて、もう一度お試しください。";

/**
 * お問い合わせフォーム。送った内容は、Google Apps Script のウェブアプリがスプレッドシートに記録し、通知メールを送る。
 * 送り先のURLが未設定のあいだは「準備中」と表示し、送信できないようにする。
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const ready = CONTACT_ENDPOINT !== "";

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ready || status === "sending") return;
    const form = e.currentTarget;
    // フォームの値を、プリフライトなしで送れる形（application/x-www-form-urlencoded）にする
    const body = new URLSearchParams();
    for (const [key, value] of new FormData(form)) if (typeof value === "string") body.append(key, value);
    body.set("page", window.location.pathname);

    setStatus("sending");
    setError("");
    try {
      const res = await fetch(CONTACT_ENDPOINT, { method: "POST", body });
      const result = (await res.json()) as { ok?: boolean; error?: string };
      if (!result.ok) throw new Error(result.error ?? "failed");
      form.reset();
      setStatus("sent");
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setError(ERRORS[code] ?? FALLBACK_ERROR);
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div className="contact-form contact-form--done glass" role="status">
        <p className="label">[ Thank you ]</p>
        <p className="contact-form__thanks">
          お問い合わせを受け付けました。内容を確認して、ご入力のメールアドレスへご連絡します。
        </p>
        <button type="button" className="pill" onClick={() => setStatus("idle")}>
          もう一度送る
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form glass" onSubmit={onSubmit}>
      <div className="contact-form__grid">
        <label className="field">
          <span className="field__label">
            <span className="label">Name</span>お名前<em>必須</em>
          </span>
          <input name="name" required maxLength={100} autoComplete="name" />
        </label>
        <label className="field">
          <span className="field__label">
            <span className="label">Company</span>会社名<em className="field__optional">任意</em>
          </span>
          <input name="company" maxLength={100} autoComplete="organization" />
        </label>
        <label className="field field--wide">
          <span className="field__label">
            <span className="label">Email</span>メールアドレス<em>必須</em>
          </span>
          <input type="email" name="email" required maxLength={254} autoComplete="email" inputMode="email" />
        </label>
        <label className="field field--wide">
          <span className="field__label">
            <span className="label">Message</span>お問い合わせ内容<em>必須</em>
          </span>
          <textarea name="message" required maxLength={4000} rows={6} />
        </label>
      </div>

      {/* ロボット対策：人には見えない欄。入力があれば送り先で受け付けない */}
      <div className="contact-form__trap" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className="contact-form__privacy">送信いただいた内容は、ご連絡のためだけに使い、ほかの目的には使いません。</p>
      {error && (
        <p className="contact-form__error" role="alert">
          {error}
        </p>
      )}
      {!ready && <p className="contact-form__error">フォームは準備中です。</p>}

      <button type="submit" className="orb orb--button" disabled={!ready || status === "sending"}>
        <span>
          {status === "sending" ? (
            "Sending…"
          ) : (
            <>
              {/* 改行の前に空白を入れて、読み上げでは「Send message」とつなげて読ませる */}
              Send <br />
              message
            </>
          )}
        </span>
      </button>
    </form>
  );
}
