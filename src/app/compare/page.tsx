import Link from "next/link";
import { FruitComparison } from "@/components/compare/FruitComparison";
import { getFruits } from "@/lib/data/fixtures";
import { parseCompareFruitParam, resolveCompareSelection } from "@/lib/fruit-compare";

type ComparePageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = {
  title: "Compare Devil Fruits | Devil Fruit Explorer",
  description: "Compare two to four Devil Fruits with curated subjective score profiles.",
};

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const params = await searchParams;
  const fruits = getFruits();
  const requestedFruits = parseCompareFruitParam(params?.fruits);
  const initialSelection = resolveCompareSelection(fruits, requestedFruits);

  return (
    <main className="min-h-screen" id="main-content">
      <header className="route-header">
        <div className="mx-auto max-w-[1500px] px-4 py-5 md:px-6">
          <Link className="text-sm font-semibold text-sea underline underline-offset-4" href="/">
            Back to atlas
          </Link>
          <p className="tech-eyebrow mt-5">Comparison Mode</p>
          <h1 className="mt-2 text-4xl font-black leading-none text-ink md:text-6xl">Combat Matrix</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
            Compare two to four fruits across offense, defense, mobility, range, utility, and narrative impact.
          </p>
        </div>
      </header>
      <div className="atlas-shell max-w-[1500px]">
        <FruitComparison
          fruits={fruits}
          initialFruitIds={initialSelection.map((fruit) => fruit.id)}
        />
      </div>
    </main>
  );
}
