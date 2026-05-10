import Link from "next/link";
import { FruitGalaxy } from "@/components/graph/FruitGalaxy";
import { getCharacters, getCrews, getFruits } from "@/lib/data/fixtures";
import { safeDecodeURIComponent } from "@/lib/url";

type GraphPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function GraphPage({ searchParams }: GraphPageProps) {
  const params = await searchParams;
  const focusParam = firstParam(params?.focus);
  const initialFocusSlug = focusParam ? safeDecodeURIComponent(focusParam) : null;
  const fruits = getFruits();
  const characters = getCharacters();
  const crews = getCrews();

  return (
    <main className="min-h-screen" id="main-content">
      <header className="route-header">
        <div className="mx-auto max-w-[1600px] px-4 py-5 md:px-6">
          <Link className="text-sm font-semibold text-sea underline underline-offset-4" href="/">
            Back to atlas
          </Link>
          <div className="mt-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="tech-eyebrow">
                Graph Mode
              </p>
              <h1 className="mt-2 text-4xl font-black leading-none text-ink md:text-6xl">Fruit Galaxy</h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
                Inspect the local relationship network between fruits, users, crews, types, ability classes, and similar powers.
              </p>
            </div>
            <Link
              className="tech-button inline-flex h-10 items-center px-4 text-sm font-semibold"
              href="/fruits"
            >
              Fruit grid
            </Link>
          </div>
        </div>
      </header>

      <div className="atlas-shell">
        <FruitGalaxy
          characters={characters}
          crews={crews}
          fruits={fruits}
          initialFocusSlug={initialFocusSlug}
        />
      </div>
    </main>
  );
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
