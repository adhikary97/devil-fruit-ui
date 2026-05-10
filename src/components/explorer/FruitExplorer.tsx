"use client";

import { useMemo, useState } from "react";
import type { Fruit } from "@/lib/types";
import {
  buildFruitExplorerFacets,
  defaultFruitExplorerFilters,
  exploreFruits,
  type FruitExplorerFilters,
  type FruitSortKey,
} from "@/lib/explorer";
import { FruitFilterPanel } from "./FruitFilterPanel";
import { FruitGrid } from "./FruitGrid";
import { FruitSearchBar } from "./FruitSearchBar";

export function FruitExplorer({
  fruits,
  initialFilters,
  initialQuery = "",
}: {
  fruits: Fruit[];
  initialFilters?: Partial<FruitExplorerFilters>;
  initialQuery?: string;
}) {
  const [filters, setFilters] = useState<FruitExplorerFilters>({
    ...defaultFruitExplorerFilters,
    query: initialQuery,
    ...initialFilters,
  });
  const [sort, setSort] = useState<FruitSortKey>("alphabetical");
  const facets = useMemo(() => buildFruitExplorerFacets(fruits), [fruits]);
  const visibleFruits = useMemo(
    () => exploreFruits(fruits, { filters, sort }),
    [fruits, filters, sort],
  );

  return (
    <section aria-label="Fruit explorer controls and results" className="grid gap-5 surface-rise">
      <FruitSearchBar
        onQueryChange={(query) => setFilters((current) => ({ ...current, query }))}
        onSortChange={setSort}
        query={filters.query}
        resultCount={visibleFruits.length}
        sort={sort}
        totalCount={fruits.length}
      />

      <div className="grid gap-5 xl:grid-cols-[19rem_1fr]">
        <div className="grid content-start gap-5 xl:sticky xl:top-5">
          <FruitFilterPanel facets={facets} filters={filters} onFiltersChange={setFilters} />
        </div>
        <FruitGrid fruits={visibleFruits} />
      </div>
    </section>
  );
}
