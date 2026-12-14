import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { PhaseList } from "@/components/PhaseList";
import { ProjectArt } from "@/components/ProjectArt";
import { TransitionLink } from "@/components/TransitionLink";
import { designs } from "@/data/designs";
import { getProject, projects } from "@/data/projects";
import { formatDuration, formatPeriod, monthsInclusive } from "@/lib/period";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return { title: project.title, description: project.summary };
}

const stackLabels = [
  ["infra", "サーバ／OS"],
  ["db", "DB／MW"],
  ["languages", "言語／FW"],
  ["tools", "ツール等"],
] as const;

const pad = (n: number) => String(n).padStart(2, "0");

function Heading({ en, children }: { en: string; children: React.ReactNode }) {
  return (
    <h2 className="sub-head">
      <span className="label">[ {en} ]</span>
      {children}
    </h2>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === slug);
  const prev = projects[index - 1];
  const next = projects[index + 1];
  const months = monthsInclusive(project.start, project.end);

  return (
    <article className="detail page" data-scene-shape={project.shape}>
      <header className="detail__hero">
        <p className="detail__nav label">
          <TransitionLink href={`/#case-${project.slug}`} direction="back">
            [ ← All works ]
          </TransitionLink>
          <span>
            [ Case {pad(project.no)} / {pad(projects.length)} ]
          </span>
        </p>
        <p className="detail__display display" aria-hidden="true">
          {project.titleEn}
        </p>
        <h1 className="detail__title">{project.title}</h1>
        <p className="detail__summary">{project.summary}</p>
      </header>

      <div className="detail__media foil">
        <div className="detail__media-inner">
          <ProjectArt slug={project.slug} />
        </div>
      </div>

      <dl className="facts">
        <div className="glass">
          <dt className="label">
            <Icon name="calendar" size={16} />
            Period
          </dt>
          <dd>
            {formatPeriod(project.start, project.end)}
            <span className="facts__sub">{formatDuration(months)}</span>
          </dd>
        </div>
        <div className="glass">
          <dt className="label">
            <Icon name="role" size={16} />
            Role
          </dt>
          <dd>{project.role}</dd>
        </div>
        <div className="glass">
          <dt className="label">
            <Icon name="team" size={16} />
            Team
          </dt>
          <dd>{project.teamSize}</dd>
        </div>
        <div className="glass">
          <dt className="label">
            <Icon name="industry" size={16} />
            Industry
          </dt>
          <dd>{project.industry}</dd>
        </div>
      </dl>

      <section className="detail__section">
        <Heading en="Phases">担当工程</Heading>
        <PhaseList phases={project.phases} showAll />
      </section>

      <section className="detail__section">
        <Heading en="Overview">プロジェクト概要</Heading>
        <dl className="definition">
          <div>
            <dt>目的</dt>
            <dd>{project.purpose}</dd>
          </div>
          <div>
            <dt>システム概要</dt>
            <dd>{project.system}</dd>
          </div>
          <div>
            <dt>進め方</dt>
            <dd>{project.method}</dd>
          </div>
        </dl>
      </section>

      <section className="detail__section">
        <Heading en="My role">自身の役割</Heading>
        <dl className="definition">
          <div>
            <dt>ポジション</dt>
            <dd>{project.position}</dd>
          </div>
          <div>
            <dt>担当フェーズ</dt>
            <dd>{project.phaseNote}</dd>
          </div>
        </dl>
      </section>

      <section className="detail__section">
        <Heading en="Tasks">具体的な作業内容</Heading>
        <dl className="definition">
          {project.tasks.map((task) => (
            <div key={task.label}>
              <dt>{task.label}</dt>
              <dd>{task.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="detail__section">
        <Heading en="Results">成果・工夫した点</Heading>
        <ul className="results">
          {project.results.map((result) => {
            if (typeof result === "string") return <li key={result}>{result}</li>;
            const design = designs.find((d) => d.slug === result.design);
            return (
              <li key={result.text}>
                {result.text}
                {design && (
                  <span className="results__example">
                    （この成果につながったLPの一例：「{design.title}」）
                    <TransitionLink href={`/#design-${design.slug}`} direction="back">
                      デザインを見る →
                    </TransitionLink>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="detail__section">
        <Heading en="Stack">使った技術</Heading>
        <dl className="stack">
          {stackLabels
            .filter(([key]) => project.stack[key].length > 0)
            .map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>
                  <ul className="chips">
                    {project.stack[key].map((item) => (
                      <li key={item}>
                        <Icon name={item} size={14} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
        </dl>
      </section>

      <nav className="pager" aria-label="ほかの実績">
        {prev ? (
          <TransitionLink
            href={`/projects/${prev.slug}/`}
            direction="back"
            shape={prev.shape}
            className="pager__link glass"
          >
            <span className="label">[ ← Prev ]</span>
            <span className="pager__en display" aria-hidden="true">
              {prev.titleEn}
            </span>
            <span className="pager__jp">{prev.title}</span>
          </TransitionLink>
        ) : (
          <span />
        )}
        {next ? (
          <TransitionLink
            href={`/projects/${next.slug}/`}
            shape={next.shape}
            className="pager__link pager__link--next glass"
          >
            <span className="label">[ Next → ]</span>
            <span className="pager__en display" aria-hidden="true">
              {next.titleEn}
            </span>
            <span className="pager__jp">{next.title}</span>
          </TransitionLink>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
