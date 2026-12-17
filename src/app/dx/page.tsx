import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";
import { dxProfile, dxWorks } from "@/data/dx";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: { absolute: `${profile.name} | ポートフォリオ（DX推進・IT企画）` },
  description: dxProfile.lead,
  openGraph: {
    title: `${profile.name} | ポートフォリオ（DX推進・IT企画）`,
    description: dxProfile.lead,
    type: "website",
    locale: "ja_JP",
  },
};

export default function DxHome() {
  return (
    <HomeView
      content={{
        ...dxProfile,
        base: "/dx",
        nameEn: profile.nameEn,
        works: dxWorks.map((w) => ({ project: w.project, no: w.no, tags: w.tags, category: w.category })),
        experienceYears: [],
      }}
    />
  );
}
