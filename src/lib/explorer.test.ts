import { describe, expect, it } from "vitest";
import { getFixtureFruits } from "@/lib/data/fixtures";
import {
  buildFruitExplorerFacets,
  defaultFruitExplorerFilters,
  exploreFruits,
  filterFruits,
  sortFruits,
} from "@/lib/explorer";

const fruits = getFixtureFruits();

describe("fruit explorer utilities", () => {
  it("searches by fruit, user, crew, type, description, and tags", () => {
    expect(search("Ope").map((fruit) => fruit.slug)).toEqual(["ope-ope-no-mi"]);
    expect(search("luffy").map((fruit) => fruit.slug)).toEqual([
      "hito-hito-no-mi-model-nika",
    ]);
    expect(search("navy").map((fruit) => fruit.slug)).toEqual(["moku-moku-no-mi"]);
    expect(search("logia").map((fruit) => fruit.slug)).toEqual(["moku-moku-no-mi"]);
    expect(search("displacement").map((fruit) => fruit.slug)).toEqual(["toki-toki-no-mi"]);
    expect(search("toon force").map((fruit) => fruit.slug)).toEqual([
      "hito-hito-no-mi-model-nika",
    ]);
  });

  it("filters by type, known-user state, crew, bounty, status, and tags", () => {
    const filtered = filterFruits(fruits, {
      ...defaultFruitExplorerFilters,
      types: ["Paramecia"],
      userPresence: "known",
      crewSlugs: ["heart-pirates"],
      bountyMin: 1_000_000_000,
      status: "alive",
      tags: ["medical"],
    });

    expect(filtered.map((fruit) => fruit.slug)).toEqual(["ope-ope-no-mi"]);
  });

  it("can isolate fruits without a known user", () => {
    const filtered = filterFruits(fruits, {
      ...defaultFruitExplorerFilters,
      userPresence: "unknown",
    });

    expect(filtered.map((fruit) => fruit.slug)).toEqual(["toki-toki-no-mi"]);
  });

  it("sorts by bounty, fruit type, crew, and user status", () => {
    expect(sortFruits(fruits, "user_bounty")[0]?.slug).toBe("hito-hito-no-mi-model-nika");
    expect(sortFruits(fruits, "fruit_type").map((fruit) => fruit.normalizedType)).toEqual([
      "Paramecia",
      "Paramecia",
      "Zoan",
      "Mythical Zoan",
      "Logia",
    ]);
    expect(sortFruits(fruits, "user_crew")[0]?.user?.crew?.name).toBe("Heart Pirates");
    expect(sortFruits(fruits, "user_status")[0]?.user?.status).toBe("alive");
  });

  it("combines filters and sorting through exploreFruits", () => {
    const explored = exploreFruits(fruits, {
      filters: {
        ...defaultFruitExplorerFilters,
        query: "utility",
      },
      sort: "alphabetical",
    });

    expect(explored.map((fruit) => fruit.slug)).toEqual([
      "Ope Ope no Mi",
      "Toki Toki no Mi",
    ].map((name) => fruits.find((fruit) => fruit.name === name)?.slug));
  });

  it("builds stable facet options from available cache data", () => {
    const facets = buildFruitExplorerFacets(fruits);

    expect(facets.types.find((item) => item.type === "Paramecia")?.count).toBe(2);
    expect(facets.crews.map((crew) => crew.name)).toEqual([
      "Heart Pirates",
      "Navy",
      "Straw Hat Pirates",
    ]);
    expect(facets.statuses).toEqual([
      expect.objectContaining({ value: "alive", count: 4 }),
    ]);
    expect(facets.tags.map((tag) => tag.tag)).toContain("rare");
    expect(facets.bountyBounds).toEqual({ min: 3000000000, max: 3000000000 });
  });
});

function search(query: string) {
  return filterFruits(fruits, {
    ...defaultFruitExplorerFilters,
    query,
  });
}
