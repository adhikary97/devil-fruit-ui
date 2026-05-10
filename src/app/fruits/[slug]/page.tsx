import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FruitDetail } from "@/components/detail/FruitDetail";
import { getFruits } from "@/lib/data/fixtures";
import { findFruitBySlug, getSimilarFruitRecommendations } from "@/lib/fruit-detail";
import { safeDecodeURIComponent } from "@/lib/url";

type FruitDetailPageParams = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams() {
  return getFruits().map((fruit) => ({ slug: fruit.slug }));
}

export async function generateMetadata({
  params,
}: FruitDetailPageParams): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = safeDecodeURIComponent(slug);
  const fruit = decodedSlug ? findFruitBySlug(getFruits(), decodedSlug) : null;

  if (!fruit) {
    return {
      title: "Fruit not found",
    };
  }

  return {
    title: `${fruit.name} | Devil Fruit Explorer`,
    description: fruit.description,
  };
}

export default async function FruitDetailPage({ params }: FruitDetailPageParams) {
  const { slug } = await params;
  const rawFruits = getFruits();
  const decodedSlug = safeDecodeURIComponent(slug);
  const rawFruit = decodedSlug ? findFruitBySlug(rawFruits, decodedSlug) : null;

  if (!rawFruit) {
    notFound();
  }

  const similarFruits = getSimilarFruitRecommendations(rawFruit, rawFruits);

  return <FruitDetail fruit={rawFruit} similarFruits={similarFruits} />;
}
