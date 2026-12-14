import { Icon } from "@/components/Icon";
import { Loader } from "@/components/Loader";
import { SectionHead } from "@/components/SectionHead";
import { DesignGallery } from "@/components/DesignGallery";
import { TidePalette } from "@/components/TidePalette";
import { TransitionLink } from "@/components/TransitionLink";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { formatDuration, formatPeriod, monthsInclusive } from "@/lib/period";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Home() {
  return (
    <>
      <Loader />
      {/* ページを移るときは、この中だけが消えたり出たりする（背景の3Dは消えない） */}
      <div className="page">
        <section id="top" className="hero">
          <p className="hero__meta label" aria-hidden="true">
            <span data-scramble-on-load>[ Portfolio ]</span>
            <span data-scramble-on-load>[ Web app · PM · Full-stack ]</span>
          </p>
          <p className="hero__display display" aria-hidden="true">
            {profile.headline.map((line, i) => (
              <span key={line} className={`hero__line hero__line--${i + 1}`}>
                <span className="hero__word" data-strike-on-load>
                  {line}
                </span>
              </span>
            ))}
          </p>
          <div className="hero__bottom">
            <div className="hero__intro glass">
              <h1 className="hero__name">{profile.nameEn}</h1>
              <p className="hero__title">{profile.title}</p>
              <p className="hero__lead">{profile.lead}</p>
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
              {profile.stats.map((stat) => (
                <div key={stat.label} className="stat glass">
                  <dt>
                    <Icon name={stat.icon} size={20} className="stat__icon" />
                    {stat.label}
                  </dt>
                  <dd>
                    {stat.prefix && <span className="stat__unit">{stat.prefix}</span>}
                    <span className="stat__num">{stat.num}</span>
                    <span className="stat__unit">{stat.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="works" className="section">
          <SectionHead no="01" en="Selected Works" jp="実績">
            要件定義から運用まで担当した、{projects.length}
            つの開発の事例です。システムの実際の画面は伏せています。
            <span className="bands__hint label">[ 帯をクリックすると、事例の詳しい内容を開きます ]</span>
          </SectionHead>
          {/* 3Dが動く環境では、この枠の位置にガラスの帯を描き、枠の文字は見えなくする（リンクとしては残す） */}
          <ol className="bands">
            {projects.map((project) => {
              const meta = `${formatPeriod(project.start, project.end)}・${formatDuration(monthsInclusive(project.start, project.end))}  /  ROLE ${project.role}  /  TEAM ${project.teamSize}`;
              return (
                <li
                  key={project.slug}
                  id={`case-${project.slug}`}
                  className="bands__slot"
                  data-band=""
                  data-band-slug={project.slug}
                  data-band-shape={project.shape}
                  data-band-no={project.no}
                  data-band-title-en={project.titleEn}
                  data-band-title={project.title}
                  data-band-meta={meta}
                  data-band-tags={project.tags.join("|")}
                >
                  <TransitionLink href={`/projects/${project.slug}/`} className="bands__link" shape={project.shape}>
                    <span className="bands__card">
                      <span className="label">[ Case {pad(project.no)} ]</span>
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
            構成（ワイヤーフレーム）とコピーの調整から、デザイン・実装まで担当した採用サイト・LPとWebアプリの画面です。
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
              {profile.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="profile__strengths glass" data-reveal>
              <h3 className="sub-head">
                <span className="label">[ Strengths ]</span>得意分野
              </h3>
              <ol className="strengths">
                {profile.strengths.map((item) => (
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
          <SectionHead no="04" en="How I Work" jp="開発の進め方" />
          <ol className="approach">
            {profile.principles.map((item, i) => (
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
          <ul className="years" data-reveal>
            {profile.experienceYears.map((item) => (
              <li key={item.name} className="glass">
                <Icon name={item.name} size={22} />
                <span className="years__name">{item.name}</span>
                <span className="years__value label">実務{item.years}</span>
              </li>
            ))}
          </ul>
          <div className="skills glass" data-reveal>
            {profile.skills.map((group) => (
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
