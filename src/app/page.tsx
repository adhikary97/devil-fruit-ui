import Image from "next/image";
import Link from "next/link";
import catalog from "../../data/catalog/devil-fruits-table.json";
import { FruitExplorer } from "@/components/explorer/FruitExplorer";
import { getFruits, getStats } from "@/lib/data/fixtures";

export default function Home() {
  const fruits = getFruits();
  const stats = getStats();
  const imageCount = fruits.filter((fruit) => fruit.imageUrl || fruit.technicalImageUrl).length;
  const updated = catalog.lastUpdated ?? "Local";
  const heroFruit = fruits.find((fruit) => fruit.imageUrl || fruit.technicalImageUrl) ?? fruits[0];
  const heroImageUrl = heroFruit ? resolveFruitImageUrl(heroFruit) : undefined;

  return (
    <main className="min-h-screen" id="main-content">
      <header className="atlas-hero">
        <div className="mx-auto grid min-h-[88svh] max-w-[1600px] gap-8 px-4 py-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_32rem] lg:items-center">
          <div className="surface-rise max-w-4xl">
            <p className="tech-eyebrow">Local-first power index</p>
            <h1 className="mt-4 text-5xl font-black leading-none text-ink md:text-7xl lg:text-8xl">
              Devil Fruit Galaxy
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted md:text-lg">
              Image-backed catalog, relationship mapping, and comparison tools for {stats.totalFruits} Devil Fruits.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="tech-button inline-flex h-11 items-center px-5 text-sm font-bold" href="/fruits">
                Open catalog
              </Link>
              <Link className="tech-button inline-flex h-11 items-center px-5 text-sm font-bold" href="/graph">
                Map relationships
              </Link>
              <Link className="tech-button inline-flex h-11 items-center px-5 text-sm font-bold" href="/compare">
                Compare powers
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-5 border-t border-white/10 pt-6 sm:grid-cols-4">
              <AtlasStat label="Fruits" value={stats.totalFruits} detail="indexed" />
              <AtlasStat label="Images" value={imageCount} detail="linked" />
              <AtlasStat label="Users" value={stats.knownUsers} detail="known" />
              <AtlasStat label="Updated" value={updated} detail="catalog" />
            </dl>
          </div>

          <div className="surface-rise hidden lg:block">
            <div className="specimen-frame aspect-[3/4] p-8">
              {heroImageUrl ? (
                <Image
                  alt={`${heroFruit.name} fruit specimen`}
                  className="object-contain p-8 drop-shadow-[0_0_34px_rgba(95,199,255,0.22)]"
                  fill
                  priority
                  sizes="32rem"
                  src={heroImageUrl}
                  unoptimized
                />
              ) : null}
              <div className="absolute bottom-5 left-5 right-5 border-t border-white/10 pt-4">
                <p className="tech-eyebrow">Featured specimen</p>
                <p className="mt-1 text-2xl font-black text-ink">{heroFruit.name}</p>
                <p className="mt-1 text-sm font-semibold text-muted">{heroFruit.normalizedType}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="atlas-shell grid gap-5" aria-labelledby="atlas-heading">
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-5 md:flex-row md:items-end">
          <div>
            <p className="tech-eyebrow">Command surface</p>
            <h2 className="mt-2 text-3xl font-black text-ink md:text-4xl" id="atlas-heading">
              Browse the catalog
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-muted">
            Search by fruit, user, class, ability, or source term. The controls below operate fully from the local cache.
          </p>
        </div>
        <FruitExplorer fruits={fruits} />
      </section>
    </main>
  );
}

function AtlasStat({ label, value, detail }: { label: string; value: number | string; detail: string }) {
  const valueClass =
    typeof value === "number"
      ? "text-2xl"
      : "whitespace-nowrap text-xl sm:text-2xl";

  return (
    <div className="metric-tile">
      <dt className="tech-eyebrow">{label}</dt>
      <dd className={`mt-1 font-black text-ink ${valueClass}`}>{value}</dd>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{detail}</p>
    </div>
  );
}

function resolveFruitImageUrl(fruit: { imageUrl?: string; technicalImageUrl?: string }): string | undefined {
  return [fruit.imageUrl, fruit.technicalImageUrl].find(
    (url): url is string => typeof url === "string" && url.trim().length > 0,
  )?.trim();
}
