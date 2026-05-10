import type { Fruit, FruitTag, FruitType } from "@/lib/types";

export type UserPresenceFilter = "all" | "known" | "unknown";

export type FruitSortKey =
  | "alphabetical"
  | "fruit_type"
  | "user_bounty"
  | "user_crew"
  | "user_status";

export type FruitExplorerFilters = {
  query: string;
  types: FruitType[];
  userPresence: UserPresenceFilter;
  crewSlugs: string[];
  status: string;
  tags: FruitTag[];
  bountyMin: number | null;
  bountyMax: number | null;
};

export type FruitExplorerOptions = {
  filters: FruitExplorerFilters;
  sort: FruitSortKey;
};

export type FruitExplorerFacets = {
  types: Array<{ type: FruitType; count: number }>;
  crews: Array<{ slug: string; name: string; count: number }>;
  statuses: Array<{ value: string; label: string; count: number }>;
  tags: Array<{ tag: FruitTag; count: number }>;
  bountyBounds: { min: number; max: number } | null;
};

export const fruitTypeOrder: FruitType[] = [
  "Paramecia",
  "Zoan",
  "Ancient Zoan",
  "Mythical Zoan",
  "Artificial Zoan",
  "Logia",
  "Unknown",
];

export const defaultFruitExplorerFilters: FruitExplorerFilters = {
  query: "",
  types: [],
  userPresence: "all",
  crewSlugs: [],
  status: "all",
  tags: [],
  bountyMin: null,
  bountyMax: null,
};

export function exploreFruits(
  fruits: Fruit[],
  { filters, sort }: FruitExplorerOptions,
): Fruit[] {
  return sortFruits(filterFruits(fruits, filters), sort);
}

export function filterFruits(fruits: Fruit[], filters: FruitExplorerFilters): Fruit[] {
  const query = normalizeSearchText(filters.query);
  const selectedTypes = new Set(filters.types);
  const selectedCrews = new Set(filters.crewSlugs);
  const selectedTags = new Set(filters.tags);

  return fruits.filter((fruit) => {
    if (query && !searchFruit(fruit, query)) {
      return false;
    }

    if (selectedTypes.size > 0 && !selectedTypes.has(fruit.normalizedType)) {
      return false;
    }

    if (filters.userPresence === "known" && !hasFruitUser(fruit)) {
      return false;
    }

    if (filters.userPresence === "unknown" && hasFruitUser(fruit)) {
      return false;
    }

    if (selectedCrews.size > 0 && !selectedCrews.has(fruit.user?.crew?.slug ?? "")) {
      return false;
    }

    if (filters.status !== "all" && normalizeFacetValue(fruit.user?.status) !== filters.status) {
      return false;
    }

    if (selectedTags.size > 0 && !fruit.tags.some((tag) => selectedTags.has(tag))) {
      return false;
    }

    const bounty = fruit.user?.bountyNumber ?? null;
    if (filters.bountyMin !== null && (bounty === null || bounty < filters.bountyMin)) {
      return false;
    }

    if (filters.bountyMax !== null && (bounty === null || bounty > filters.bountyMax)) {
      return false;
    }

    return true;
  });
}

export function sortFruits(fruits: Fruit[], sort: FruitSortKey): Fruit[] {
  return [...fruits].sort((left, right) => {
    switch (sort) {
      case "fruit_type":
        return (
          fruitTypeOrder.indexOf(left.normalizedType) -
            fruitTypeOrder.indexOf(right.normalizedType) ||
          compareText(left.name, right.name)
        );
      case "user_bounty":
        return (
          (right.user?.bountyNumber ?? -1) - (left.user?.bountyNumber ?? -1) ||
          compareText(left.name, right.name)
        );
      case "user_crew":
        return (
          compareText(left.user?.crew?.name ?? "zzzz", right.user?.crew?.name ?? "zzzz") ||
          compareText(left.name, right.name)
        );
      case "user_status":
        return (
          compareText(left.user?.status ?? "zzzz", right.user?.status ?? "zzzz") ||
          compareText(left.name, right.name)
        );
      case "alphabetical":
      default:
        return compareText(left.name, right.name);
    }
  });
}

export function buildFruitExplorerFacets(fruits: Fruit[]): FruitExplorerFacets {
  const typeCounts = new Map<FruitType, number>();
  const crewCounts = new Map<string, { slug: string; name: string; count: number }>();
  const statusCounts = new Map<string, { value: string; label: string; count: number }>();
  const tagCounts = new Map<FruitTag, number>();
  const bounties: number[] = [];

  for (const fruit of fruits) {
    typeCounts.set(fruit.normalizedType, (typeCounts.get(fruit.normalizedType) ?? 0) + 1);

    if (fruit.user?.crew) {
      const existing = crewCounts.get(fruit.user.crew.slug);
      crewCounts.set(fruit.user.crew.slug, {
        slug: fruit.user.crew.slug,
        name: fruit.user.crew.name,
        count: (existing?.count ?? 0) + 1,
      });
    }

    if (fruit.user?.status) {
      const value = normalizeFacetValue(fruit.user.status);
      const existing = statusCounts.get(value);
      statusCounts.set(value, {
        value,
        label: fruit.user.status,
        count: (existing?.count ?? 0) + 1,
      });
    }

    for (const tag of fruit.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }

    if (typeof fruit.user?.bountyNumber === "number") {
      bounties.push(fruit.user.bountyNumber);
    }
  }

  return {
    types: fruitTypeOrder.map((type) => ({ type, count: typeCounts.get(type) ?? 0 })),
    crews: [...crewCounts.values()].sort((left, right) => compareText(left.name, right.name)),
    statuses: [...statusCounts.values()].sort((left, right) => compareText(left.label, right.label)),
    tags: [...tagCounts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((left, right) => compareText(formatTag(left.tag), formatTag(right.tag))),
    bountyBounds:
      bounties.length > 0
        ? {
            min: Math.min(...bounties),
            max: Math.max(...bounties),
          }
        : null,
  };
}

export function formatTag(tag: string): string {
  return tag
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatBounty(value: number | null | undefined): string {
  return typeof value === "number" ? value.toLocaleString("en-US") : "Unknown";
}

function searchFruit(fruit: Fruit, normalizedQuery: string): boolean {
  const fields = [
    fruit.name,
    fruit.romanName,
    fruit.description,
    fruit.normalizedType,
    fruit.rawType,
    fruit.user?.name,
    ...fruit.users,
    fruit.localizedName,
    fruit.user?.crew?.name,
    fruit.user?.job,
    ...fruit.tags,
    ...fruit.tags.map(formatTag),
  ];

  return fields.some((field) => normalizeSearchText(field).includes(normalizedQuery));
}

function hasFruitUser(fruit: Fruit): boolean {
  return Boolean(fruit.user || fruit.users.length > 0);
}

function normalizeSearchText(value: unknown): string {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function normalizeFacetValue(value: unknown): string {
  return normalizeSearchText(value).replace(/\s+/g, "-") || "unknown";
}

function compareText(left: string, right: string): number {
  return left.localeCompare(right, "en", { sensitivity: "base" });
}
