import { Icon } from "@/components/Icon";
import { Loader } from "@/components/Loader";
import { SectionHead } from "@/components/SectionHead";
import { DesignGallery } from "@/components/DesignGallery";
import { TidePalette } from "@/components/TidePalette";
import { TransitionLink } from "@/components/TransitionLink";
import type { Project } from "@/data/projects";
import { formatDuration, formatPeriod, monthsInclusive } from "@/lib/period";
import type { SiteBase } from "@/lib/site";

const pad = (n: number) => String(n).padStart(2, "0");

export type HomeWork = {
  project: Project;
  /** このページでの事例の番号 */
  no: number;
  /** 帯に出す言葉 */
  tags: readonly string[];
  /** 番号の横に添える分類（DX向けのページだけ） */
  category?: string;
};

export type HomeContent = {
  base: SiteBase;
  nameEn: string;
  heroMeta: string;
  headline: readonly string[];
  title: string;
  lead: string;
  stats: readonly { prefix: string; num: string; unit: string; label: string; icon: string }[];
  works: readonly HomeWork[];
  worksLead: string;
  designsLead: string;
  about: readonly string[];
  strengths: readonly { icon: string; text: string }[];
  approachJp: string;
  principles: readonly { icon: string; title: string; body: string }[];
  skills: readonly { category: string; icon: string; items: readonly string[] }[];
  experienceYears: readonly { name: string; years: string }[];
};

/** トップページの中身。トップ（/）とDX向けのページ（/dx/）で、載せる文章と事例の並びだけを変えて使う */
export function HomeView({ content: c }: { content: HomeContent }) {
  return (
    <>
      <Loader />
      {/* ページを移るときは、この中だけが消えたり出たりする（背景の3Dは消えない） */}
      <div className="page">
        <section id="top" className="hero">
          <p className="hero__meta label" aria-hidden="true">
            <span data-scramble-on-load>[ Portfolio ]</span>
            <span data-scramble-on-load>{c.heroMeta}</span>
          </p>
          <p className="hero__display display" aria-hidden="true">
            {c.headline.map((line, i) => (
              <span key={line} className={`hero__line hero__line--${i + 1}`}>
                <span className="hero__word" data-strike-on-load>
                  {line}
                </span>
              </span>
            ))}
          </p>
          <div className="hero__bottom">
            <div className="hero__intro glass">
              <h1 className="hero__name">{c.nameEn}</h1>
              <p className="hero__title">{c.title}</p>
              <p className="hero__lead">{c.lead}</p>
              <div className="hero__actions">
                <a className="pill pill--dark" href="#works">
                  実績を見る<span aria-hidden="true">↓</span>
                </a>
                <a className="pill" href="#contact">
                  <Icon name="call" size={18} />
                  お問い合わせ
                </a>
              </div>
            </div>
            <dl className="stats">
              {c.stats.map((stat) => (
                <div key={stat.label} className="stat glass">
                  <dt>
                    <Icon name={stat.icon} size={20} className="stat__icon" />
                    {stat.label}
                  </dt>
                  <dd>
                    {stat.prefix && <span className="stat__unit">{stat.prefix}</span>}
                    {/* 4桁以上の数字は、枠に収まるように小さくする */}
                    <span className="stat__num" data-long={stat.num.length >= 4 || undefined}>
                      {stat.num}
                    </span>
                    <span className="stat__unit">{stat.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="works" className="section">
          <SectionHead no="01" en="Selected Works" jp="実績">
            {c.worksLead}
            <span className="bands__hint label">[ 帯をクリックすると、事例の詳しい内容を開きます ]</span>
          </SectionHead>
          {/* 3Dが動く環境では、この枠の位置にガラスの帯を描き、枠の文字は見えなくする（リンクとしては残す） */}
          <ol className="bands">
            {c.works.map(({ project, no, tags, category }) => {
              const meta = `${formatPeriod(project.start, project.end)}・${formatDuration(monthsInclusive(project.start, project.end))}  /  ROLE ${project.role}  /  TEAM ${project.teamSize}`;
              return (
                <li
                  key={project.slug}
                  id={`case-${project.slug}`}
                  className="bands__slot"
                  data-band=""
                  // 3Dの帯は slug ごとに作って使い回すので、入口ごとに別の帯にする（番号や言葉が違うため）
                  data-band-slug={`${c.base}${project.slug}`}
                  data-band-shape={project.shape}
                  data-band-no={no}
                  data-band-title-en={project.titleEn}
                  data-band-title={project.title}
                  data-band-meta={meta}
                  data-band-tags={tags.join("|")}
                >
                  <TransitionLink
                    href={`${c.base}/projects/${project.slug}/`}
                    className="bands__link"
                    shape={project.shape}
                  >
                    <span className="bands__card">
                      <span className="label">
                        [ Case {pad(no)}
                        {category && ` · ${category}`} ]
                      </span>
                      <span className="bands__title display">{project.titleEn}</span>
                      <span className="bands__jp">{project.title}</span>
                      <span className="visually-hidden">{project.summary}</span>
                      <span className="bands__meta label">{meta}</span>
                    </span>
                  </TransitionLink>
                </li>
              );
            })}
          </ol>
        </section>

        <section id="designs" className="section">
          <SectionHead no="02" en="Designs" jp="デザイン">
            {c.designsLead}
            <span className="section-head__hint label">
              [ カードを押すと、ページ全体を見られます。実在の方の氏名は伏せています ]
            </span>
          </SectionHead>
          <DesignGallery />
        </section>

        <section id="profile" className="section">
          <SectionHead no="03" en="Profile" jp="プロフィール" />
          <div className="profile">
            <div className="profile__about" data-reveal>
              {c.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="profile__strengths glass" data-reveal>
              <h3 className="sub-head">
                <span className="label">[ Strengths ]</span>得意分野
              </h3>
              <ol className="strengths">
                {c.strengths.map((item) => (
                  <li key={item.text}>
                    <span className="icon-badge">
                      <Icon name={item.icon} size={20} />
                    </span>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="approach" className="section">
          <SectionHead no="04" en="How I Work" jp={c.approachJp} />
          <ol className="approach">
            {c.principles.map((item, i) => (
              <li key={item.title} className="approach__item glass" data-reveal>
                <div className="approach__head">
                  <span className="approach__no label" aria-hidden="true">
                    [ {pad(i + 1)} ]
                  </span>
                  <span className="icon-badge icon-badge--large">
                    <Icon name={item.icon} size={26} />
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills" className="section">
          <SectionHead no="05" en="Skills" jp="スキル" />
          {c.experienceYears.length > 0 && (
            <ul className="years" data-reveal>
              {c.experienceYears.map((item) => (
                <li key={item.name} className="glass">
                  <Icon name={item.name} size={22} />
                  <span className="years__name">{item.name}</span>
                  <span className="years__value label">実務{item.years}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="skills glass" data-reveal>
            {c.skills.map((group) => (
              <div key={group.category} className="skills__row">
                <h3 className="skills__category">
                  <span className="icon-badge">
                    <Icon name={group.icon} size={18} />
                  </span>
                  {group.category}
                </h3>
                <ul className="chips">
                  {group.items.map((item) => (
                    <li key={item}>
                      <Icon name={item} size={14} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
      {/* 画面の下に固定するバー：波紋の案内と、背景の色のパレット。ページの切り替えで動く .page の外に置く */}
      <div className="wavebar">
        <p className="wavebar__label wavebar__scroll" aria-hidden="true">
          Scroll to explore my work
        </p>
        <TidePalette />
        <p className="wavebar__label wavebar__hold" aria-hidden="true">
          Press &amp; hold <span className="wavebar__long">anywhere </span>to make waves
        </p>
        <button type="button" className="wavebar__terminal label" data-terminal-open>
          [ /&nbsp; Terminal ]
        </button>
      </div>
    </>
  );
}
