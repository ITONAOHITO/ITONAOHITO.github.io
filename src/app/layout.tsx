import type { Metadata } from "next";
import { Anton, IBM_Plex_Mono, Noto_Sans_JP, Oswald } from "next/font/google";
import { ContactForm } from "@/components/ContactForm";
import { DebugHud } from "@/components/DebugHud";
import { PageTransitions } from "@/components/PageTransitions";
import { RevealObserver } from "@/components/RevealObserver";
import { ScrollScene } from "@/components/ScrollScene";
import { Terminal } from "@/components/Terminal";
import { Tide } from "@/components/Tide";
import { BackToTop, SiteBrand, SiteNav } from "@/components/SiteNav";
import { profile } from "@/data/profile";
import "./globals.css";

// 英字の見出し（縦長の極太）と、ラベル（等幅）
const display = Anton({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-mono", display: "swap" });
// 日本語：どの端末でも同じ見た目になるよう Noto Sans JP を読み込む（太さを自由に選べる可変フォント）。
// 文字の範囲ごとに分かれたファイルを、使う文字の分だけ読み込むので、先読みはしない
const jp = Noto_Sans_JP({ subsets: ["latin"], variable: "--font-noto", display: "swap", preload: false });
// 画面の下に固定するバーの文字。見出しと同じ縦長の書体で、少し細いもの（邪魔にならないように）
const condensed = Oswald({ weight: ["400"], subsets: ["latin"], variable: "--font-condensed", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://itonaohito.github.io"),
  title: {
    default: `${profile.name} | ポートフォリオ`,
    template: `%s | ${profile.name} ポートフォリオ`,
  },
  description: profile.lead,
  openGraph: {
    title: `${profile.name} | ポートフォリオ`,
    description: profile.lead,
    type: "website",
    locale: "ja_JP",
  },
};

const year = new Date().getFullYear();

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-scroll-behavior：ページ内のリンクはなめらかにスクロールし、ページを移ったときは一瞬で先頭（や #の場所）へ移る
    <html
      lang="ja"
      className={`${display.variable} ${mono.variable} ${condensed.variable} ${jp.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <a className="skip-link" href="#main">
          本文へ移動
        </a>
        <header className="site-header">
          <SiteBrand nameEn={profile.nameEn} name={profile.name} />
          <nav aria-label="メニュー">
            <SiteNav />
          </nav>
        </header>

        {/* 背景の水面（長押しで波紋が広がる）と、背面の3D。レイアウトに置くので、ページを移っても消えない */}
        <Tide />
        <ScrollScene />
        <main id="main">{children}</main>

        <footer id="contact" className="contact">
          <p className="contact__eyebrow label" data-reveal>
            [ Contact ]
          </p>
          <p className="contact__title display" aria-hidden="true" data-reveal="strike">
            <span>Let&apos;s build</span>
            <span>together</span>
          </p>
          <h2 className="contact__heading">お問い合わせ</h2>
          <p className="contact__lead glass-band" data-reveal>
            お仕事のご相談やご質問は、こちらのフォームからお送りください。内容を確認して、ご入力のメールアドレスへご連絡します。
          </p>
          <ContactForm />
          <ul className="contact__links label glass">
            <li>
              <button type="button" className="contact__terminal" data-terminal-open>
                [ &gt;_ Terminal ]
              </button>
            </li>
            <li>
              <BackToTop />
            </li>
          </ul>
          <p className="contact__note">
            このサイトに載せている事例とデザインの作品は、いずれも掲載の許可を得たものです。開発の事例のコードと画面は、勤務先と取引先の資産のため公開していません。デザインの作品は、実在の方の氏名を伏せて載せています。
          </p>
          <p className="contact__copy label">
            <span>
              © {year} {profile.nameEn}
            </span>
            <span>Next.js · TypeScript · three.js · GitHub Pages</span>
          </p>
        </footer>
        <RevealObserver />
        <PageTransitions />
        <Terminal />
        <DebugHud />
      </body>
    </html>
  );
}
