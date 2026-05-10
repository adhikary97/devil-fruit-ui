import { formatTag } from "@/lib/explorer";
import { fruitIdFromSafeSpoilerSlug } from "@/lib/spoilers";
import type { AbilityClass, CachedCharacter, CrewSummary, Fruit, FruitType } from "@/lib/types";

export type GalaxyNodeGroup = "fruit" | "user" | "crew" | "type" | "ability";

export type GalaxyEdgeRelation =
  | "focus"
  | "used_by"
  | "crew"
  | "typed_as"
  | "classified_as"
  | "similar_to";

export type GalaxyRelationToggle = "users" | "crew" | "type" | "abilities" | "similar";

export type GalaxyNode = {
  id: string;
  group: GalaxyNodeGroup;
  label: string;
  radius: number;
  x: number;
  y: number;
  detail: {
    heading: string;
    subheading: string;
    facts: Array<{ label: string; value: string }>;
    fruitSlug?: string;
    fruitType?: FruitType;
    abilityClasses?: AbilityClass[];
    bountyNumber?: number | null;
    imageUrl?: string;
    relationToFocus: GalaxyRelationToggle | "focus";
    canFocus?: boolean;
    searchTerms: string[];
  };
};

export type GalaxyEdge = {
  id: string;
  source: string;
  target: string;
  relation: GalaxyEdgeRelation;
};

export type FruitGalaxyGraph = {
  focus: {
    fruitId: number;
    slug: string;
    label: string;
  };
  nodes: GalaxyNode[];
  edges: GalaxyEdge[];
  facets: {
    relationships: Array<{ relationship: GalaxyRelationToggle; label: string; count: number }>;
  };
};

export type FruitGalaxyFilters = {
  relationships: GalaxyRelationToggle[];
};

export const defaultGraphFocusSlug = "op-op-fruit";

export const galaxyRelationshipOptions: Array<{ relationship: GalaxyRelationToggle; label: string }> = [
  { relationship: "users", label: "Users" },
  { relationship: "crew", label: "Crew" },
  { relationship: "type", label: "Type" },
  { relationship: "abilities", label: "Abilities" },
  { relationship: "similar", label: "Similar fruits" },
];

export const defaultFruitGalaxyFilters: FruitGalaxyFilters = {
  relationships: galaxyRelationshipOptions.map(({ relationship }) => relationship),
};

export function buildFruitGalaxyGraph({
  fruits,
  characters,
  crews,
  focusSlug = defaultGraphFocusSlug,
}: {
  fruits: Fruit[];
  characters: CachedCharacter[];
  crews: CrewSummary[];
  focusSlug?: string | null;
}): FruitGalaxyGraph {
  const focusFruit = resolveFocusFruit(fruits, focusSlug);
  const charactersByName = new Map(characters.map((character) => [normalizeKey(character.name), character]));
  const crewsById = new Map(crews.map((crew) => [crew.id, crew]));
  const fruitsById = new Map(fruits.map((fruit) => [fruit.id, fruit]));
  const nodes: GalaxyNode[] = [];
  const edges: GalaxyEdge[] = [];

  const focusNodeId = fruitNodeId(focusFruit.id);
  nodes.push(
    createNode({
      id: focusNodeId,
      group: "fruit",
      label: focusFruit.name,
      radius: 64,
      x: 520,
      y: 320,
      heading: focusFruit.name,
      subheading: `${focusFruit.normalizedType} Devil Fruit`,
      relationToFocus: "focus",
      fruitSlug: focusFruit.slug,
      fruitType: focusFruit.normalizedType,
      imageUrl: focusFruit.imageUrl ?? focusFruit.technicalImageUrl,
      canFocus: false,
      facts: [
        { label: "Type", value: focusFruit.normalizedType },
        { label: "Known users", value: formatUsers(focusFruit) },
        { label: "Ability classes", value: formatAbilityClasses(focusFruit.abilityClasses) },
        { label: "Similar fruit links", value: focusFruit.similarFruitIds.length.toString() },
      ],
      searchTerms: fruitSearchTerms(focusFruit),
    }),
  );

  const relationshipNodes: GalaxyNode[] = [];

  for (const userName of focusFruit.users) {
    const character = charactersByName.get(normalizeKey(userName));
    const id = `user:${slugifyGraphKey(userName)}`;
    relationshipNodes.push(
      createNode({
        id,
        group: "user",
        label: userName,
        radius: characterRadius(character?.bountyNumber),
        x: 0,
        y: 0,
        heading: userName,
        subheading: character ? "Joined Devil Fruit user" : "Source-listed Devil Fruit user",
        relationToFocus: "users",
        bountyNumber: character?.bountyNumber,
        facts: [
          { label: "Fruit", value: focusFruit.name },
          { label: "Crew", value: character?.crew?.name ?? "Unassigned" },
          { label: "Bounty", value: formatBountyValue(character?.bountyNumber) },
          { label: "Status", value: character?.status ?? "Unknown" },
        ],
        searchTerms: [
          userName,
          character?.job,
          character?.status,
          character?.crew?.name,
          focusFruit.name,
        ],
      }),
    );
    edges.push({
      id: `${focusNodeId}->${id}`,
      source: focusNodeId,
      target: id,
      relation: "used_by",
    });
  }

  const crew = focusFruit.user?.crew ? crewsById.get(focusFruit.user.crew.id) ?? focusFruit.user.crew : null;
  if (crew) {
    const id = `crew:${crew.id}`;
    relationshipNodes.push(
      createNode({
        id,
        group: "crew",
        label: crew.name,
        radius: 38,
        x: 0,
        y: 0,
        heading: crew.name,
        subheading: "Crew or organization",
        relationToFocus: "crew",
        facts: [
          { label: "Focused user", value: focusFruit.user?.name ?? "Unknown" },
          { label: "Status", value: crew.status ?? "Unknown" },
          { label: "Yonko crew", value: crew.isYonko ? "Yes" : "No" },
        ],
        searchTerms: [crew.name, crew.romanName, crew.status, focusFruit.user?.name],
      }),
    );
    edges.push({
      id: `${focusNodeId}->${id}`,
      source: focusNodeId,
      target: id,
      relation: "crew",
    });
  }

  const typeId = `type:${slugifyGraphKey(focusFruit.normalizedType)}`;
  relationshipNodes.push(
    createNode({
      id: typeId,
      group: "type",
      label: focusFruit.normalizedType,
      radius: 40,
      x: 0,
      y: 0,
      heading: focusFruit.normalizedType,
      subheading: "Normalized fruit type",
      relationToFocus: "type",
      fruitType: focusFruit.normalizedType,
      facts: [
        {
          label: "Catalog fruits",
          value: fruits.filter((fruit) => fruit.normalizedType === focusFruit.normalizedType).length.toString(),
        },
        { label: "Raw type", value: focusFruit.rawType },
      ],
      searchTerms: [focusFruit.normalizedType, focusFruit.rawType],
    }),
  );
  edges.push({
    id: `${focusNodeId}->${typeId}`,
    source: focusNodeId,
    target: typeId,
    relation: "typed_as",
  });

  for (const abilityClass of focusFruit.abilityClasses) {
    const id = `ability:${abilityClass}`;
    const label = formatTag(abilityClass);
    relationshipNodes.push(
      createNode({
        id,
        group: "ability",
        label,
        radius: 36,
        x: 0,
        y: 0,
        heading: label,
        subheading: "Ability classification",
        relationToFocus: "abilities",
        abilityClasses: [abilityClass],
        facts: [
          {
            label: "Catalog fruits",
            value: fruits.filter((fruit) => fruit.abilityClasses.includes(abilityClass)).length.toString(),
          },
          { label: "Focused fruit", value: focusFruit.name },
        ],
        searchTerms: [abilityClass, label, focusFruit.name],
      }),
    );
    edges.push({
      id: `${focusNodeId}->${id}`,
      source: focusNodeId,
      target: id,
      relation: "classified_as",
    });
  }

  positionRing(relationshipNodes, { centerX: 520, centerY: 320, radiusX: 255, radiusY: 190, startAngle: -120 });
  nodes.push(...relationshipNodes);

  const similarNodes = focusFruit.similarFruitIds
    .map((id) => fruitsById.get(id))
    .filter((fruit): fruit is Fruit => Boolean(fruit))
    .slice(0, 8)
    .map((fruit) =>
      createNode({
        id: fruitNodeId(fruit.id),
        group: "fruit",
        label: fruit.name,
        radius: 42,
        x: 0,
        y: 0,
        heading: fruit.name,
        subheading: `${fruit.normalizedType} Devil Fruit`,
        relationToFocus: "similar",
        fruitSlug: fruit.slug,
        fruitType: fruit.normalizedType,
        imageUrl: fruit.imageUrl ?? fruit.technicalImageUrl,
        canFocus: true,
        facts: [
          { label: "Type", value: fruit.normalizedType },
          { label: "Known users", value: formatUsers(fruit) },
          { label: "Shared classes", value: formatSharedAbilities(focusFruit, fruit) },
        ],
        searchTerms: fruitSearchTerms(fruit),
      }),
    );

  positionRing(similarNodes, { centerX: 520, centerY: 320, radiusX: 430, radiusY: 300, startAngle: -100 });
  for (const node of similarNodes) {
    nodes.push(node);
    edges.push({
      id: `${focusNodeId}->${node.id}`,
      source: focusNodeId,
      target: node.id,
      relation: "similar_to",
    });
  }

  return {
    focus: {
      fruitId: focusFruit.id,
      slug: focusFruit.slug,
      label: focusFruit.name,
    },
    nodes,
    edges: edges.sort((left, right) => left.id.localeCompare(right.id)),
    facets: buildRelationshipFacets(nodes),
  };
}

export function filterFruitGalaxyGraph(
  graph: FruitGalaxyGraph,
  filters: FruitGalaxyFilters,
): FruitGalaxyGraph {
  const visibleRelationships = new Set(filters.relationships);
  const nodes = graph.nodes.filter(
    (node) => node.detail.relationToFocus === "focus" || visibleRelationships.has(node.detail.relationToFocus),
  );
  const visibleNodeIds = new Set(nodes.map((node) => node.id));
  const edges = graph.edges.filter(
    (edge) => visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target),
  );

  return {
    ...graph,
    nodes,
    edges,
  };
}

export function resolveFocusFruit(fruits: Fruit[], focusSlug: string | null | undefined): Fruit {
  const fallback =
    fruits.find((fruit) => fruit.slug === defaultGraphFocusSlug) ??
    fruits[0];

  if (!fallback) {
    throw new Error("Cannot build Fruit Galaxy graph without fruit data");
  }

  const trimmed = String(focusSlug ?? "").trim();
  if (!trimmed) {
    return fallback;
  }

  const safeSpoilerId = fruitIdFromSafeSpoilerSlug(trimmed);
  const numericId = Number(trimmed);
  return (
    fruits.find(
      (fruit) =>
        fruit.slug === trimmed ||
        fruit.romanName === trimmed ||
        fruit.id === safeSpoilerId ||
        (Number.isSafeInteger(numericId) && fruit.id === numericId),
    ) ?? fallback
  );
}

function createNode({
  id,
  group,
  label,
  radius,
  x,
  y,
  heading,
  subheading,
  facts,
  relationToFocus,
  fruitSlug,
  fruitType,
  abilityClasses,
  bountyNumber,
  imageUrl,
  canFocus,
  searchTerms,
}: Omit<GalaxyNode, "detail"> & {
  heading: string;
  subheading: string;
  facts: Array<{ label: string; value: string }>;
  relationToFocus: GalaxyNode["detail"]["relationToFocus"];
  fruitSlug?: string;
  fruitType?: FruitType;
  abilityClasses?: AbilityClass[];
  bountyNumber?: number | null;
  imageUrl?: string;
  canFocus?: boolean;
  searchTerms: unknown[];
}): GalaxyNode {
  return {
    id,
    group,
    label,
    radius,
    x,
    y,
    detail: {
      heading,
      subheading,
      facts,
      fruitSlug,
      fruitType,
      abilityClasses,
      bountyNumber,
      imageUrl,
      relationToFocus,
      canFocus,
      searchTerms: searchTerms.map((term) => String(term ?? "")).filter(Boolean),
    },
  };
}

function positionRing(
  nodes: GalaxyNode[],
  {
    centerX,
    centerY,
    radiusX,
    radiusY,
    startAngle,
  }: {
    centerX: number;
    centerY: number;
    radiusX: number;
    radiusY: number;
    startAngle: number;
  },
) {
  if (nodes.length === 0) {
    return;
  }

  const step = 360 / nodes.length;
  nodes.forEach((node, index) => {
    const angle = ((startAngle + step * index) * Math.PI) / 180;
    node.x = Math.round(centerX + Math.cos(angle) * radiusX);
    node.y = Math.round(centerY + Math.sin(angle) * radiusY);
  });
}

function buildRelationshipFacets(nodes: GalaxyNode[]): FruitGalaxyGraph["facets"] {
  return {
    relationships: galaxyRelationshipOptions.map(({ relationship, label }) => ({
      relationship,
      label,
      count: nodes.filter((node) => node.detail.relationToFocus === relationship).length,
    })),
  };
}

function fruitSearchTerms(fruit: Fruit): unknown[] {
  return [
    fruit.name,
    fruit.romanName,
    fruit.localizedName,
    fruit.normalizedType,
    fruit.rawType,
    fruit.description,
    fruit.user?.name,
    fruit.user?.crew?.name,
    ...fruit.users,
    ...fruit.abilityClasses,
    ...fruit.abilityClasses.map(formatTag),
    ...fruit.tags,
    ...fruit.tags.map(formatTag),
  ];
}

function formatUsers(fruit: Fruit): string {
  return fruit.users.length > 0 ? fruit.users.join(", ") : fruit.user?.name ?? "No known current user";
}

function formatAbilityClasses(abilityClasses: AbilityClass[]): string {
  return abilityClasses.length > 0 ? abilityClasses.map(formatTag).join(", ") : "None curated yet";
}

function formatSharedAbilities(left: Fruit, right: Fruit): string {
  const rightClasses = new Set(right.abilityClasses);
  const shared = left.abilityClasses.filter((abilityClass) => rightClasses.has(abilityClass));
  return shared.length > 0 ? shared.map(formatTag).join(", ") : "Similarity vector";
}

function characterRadius(bounty: number | null | undefined): number {
  if (typeof bounty !== "number") {
    return 34;
  }

  if (bounty >= 3_000_000_000) {
    return 42;
  }

  if (bounty >= 500_000_000) {
    return 38;
  }

  return 34;
}

function formatBountyValue(value: number | null | undefined): string {
  return typeof value === "number" ? value.toLocaleString("en-US") : "Unknown";
}

function fruitNodeId(id: number): string {
  return `fruit:${id}`;
}

function normalizeKey(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function slugifyGraphKey(value: string): string {
  return normalizeKey(value)
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
