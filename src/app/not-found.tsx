import { TransitionLink } from "@/components/TransitionLink";

export default function NotFound() {
  return (
    <section className="not-found page">
      <p className="label">[ Error ]</p>
      <p className="not-found__code display" aria-hidden="true">
        404
      </p>
      <h1 className="not-found__title">ページが見つかりません</h1>
      <p>URLが変わったか、ページが削除された可能性があります。</p>
      <p>
        <TransitionLink href="/" direction="back" className="pill pill--dark">
          トップへ戻る
        </TransitionLink>
      </p>
    </section>
  );
}
