import Link from "next/link";
import { FruitExplorer } from "@/components/explorer/FruitExplorer";
import { getFruits } from "@/lib/data/fixtures";
import { defaultFruitExplorerFilters, type FruitExplorerFilters } from "@/lib/explorer";
import type { FruitTag, FruitType } from "@/lib/types";

type SearchParams = Record<string, string | string[] | undefined>;

const fruitTypes: FruitType[] = [
  "Paramecia",
  "Zoan",
  "Ancient Zoan",
  "Mythical Zoan",
  "Artificial Zoan",
  "Logia",
  "Unknown",
];

export default async function FruitsPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const params = (await searchParams) ?? {};
  const fruits = getFruits();
  const initialFilters = buildInitialFilters(params);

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
                Explorer Mode
              </p>
              <h1 className="mt-2 text-4xl font-black leading-none text-ink md:text-6xl">Catalog Grid</h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
                Filter the full image-backed Devil Fruit index by type, crew, user status, bounty, and power tags.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                className="tech-button inline-flex h-10 items-center px-4 text-sm font-semibold"
                href="/compare"
              >
                Compare
              </Link>
              <Link
                className="tech-button inline-flex h-10 items-center px-4 text-sm font-semibold"
                href="/graph"
              >
                Fruit Galaxy
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="atlas-shell">
        <FruitExplorer
          fruits={fruits}
          initialFilters={initialFilters}
          key={[
            initialFilters.query,
            initialFilters.types.join(","),
            initialFilters.userPresence,
            initialFilters.tags.join(","),
          ].join("|")}
        />
      </div>
    </main>
  );
}

function buildInitialFilters(params: SearchParams): FruitExplorerFilters {
  const query = readParam(params.query);
  const type = readParam(params.type);
  const tag = readParam(params.tag);
  const user = readParam(params.user);
  const initialTypes = fruitTypes.includes(type as FruitType) ? [type as FruitType] : [];

  return {
    ...defaultFruitExplorerFilters,
    query,
    types: initialTypes,
    userPresence: user === "known" || user === "unknown" ? user : "all",
    tags: tag ? [tag as FruitTag] : [],
  };
}

function readParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}
