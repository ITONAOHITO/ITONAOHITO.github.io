import { HomeView } from "@/components/HomeView";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

export default function Home() {
  return (
    <HomeView
      content={{
        ...profile,
        base: "",
        heroMeta: "[ Web app · PM · Full-stack ]",
        works: projects.map((project) => ({ project, no: project.no, tags: project.tags })),
        worksLead: `要件定義から運用まで担当した、${projects.length}つの開発の事例です。システムの実際の画面は伏せています。`,
        designsLead:
          "構成（ワイヤーフレーム）とコピーの調整から、デザイン・実装まで担当した採用サイト・LPとWebアプリの画面です。",
        approachJp: "開発の進め方",
      }}
    />
  );
}
