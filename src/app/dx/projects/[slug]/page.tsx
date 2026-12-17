import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/ProjectDetail";
import { dxWorks } from "@/data/dx";
import { profile } from "@/data/profile";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return dxWorks.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const work = dxWorks.find((w) => w.slug === slug);
  if (!work) return {};
  return {
    title: { absolute: `${work.project.title} | ${profile.name} ポートフォリオ（DX推進・IT企画）` },
    description: work.issue,
  };
}

const list = dxWorks.map((w) => ({ project: w.project, no: w.no }));

export default async function DxProjectPage({ params }: Props) {
  const { slug } = await params;
  const work = dxWorks.find((w) => w.slug === slug);
  if (!work) notFound();
  return <ProjectDetail project={work.project} list={list} base="/dx" dx={work} />;
}
