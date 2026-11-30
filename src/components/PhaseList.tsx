import { PHASES, type Phase } from "@/data/projects";

type Props = { phases: readonly Phase[]; showAll?: boolean };

/** 担当工程。showAll のときは全工程を並べ、担当したものだけを強調する */
export function PhaseList({ phases, showAll = false }: Props) {
  const items = showAll ? PHASES : PHASES.filter((p) => phases.includes(p));
  return (
    <ul className="phases" aria-label="担当工程">
      {items.map((phase) => {
        const active = phases.includes(phase);
        return (
          <li key={phase} className={active ? "phase phase--active" : "phase"}>
            {phase}
            {showAll && <span className="visually-hidden">{active ? "（担当）" : "（担当外）"}</span>}
          </li>
        );
      })}
    </ul>
  );
}
