import type {
  ApiFruit,
  CacheSource,
  CachedCharacter,
  CanonStatus,
  CrewSummary,
  Fruit,
  AwakeningStatus,
  FruitEnrichment,
  FruitEnrichmentMap,
  FruitGraph,
  FruitType,
  NormalizedCache,
} from "../types";

const stableGeneratedAt = "1970-01-01T00:00:00.000Z";

const fruitTypeMap: Record<string, FruitType> = {
  paramecia: "Paramecia",
  logia: "Logia",
  zoan: "Zoan",
  "zoan antique": "Ancient Zoan",
  "ancient zoan": "Ancient Zoan",
  "zoan mythique": "Mythical Zoan",
  "mythical zoan": "Mythical Zoan",
  smile: "Artificial Zoan",
  "artificial zoan": "Artificial Zoan",
};

const fruitTypeVectorOrder: FruitType[] = [
  "Paramecia",
  "Zoan",
  "Ancient Zoan",
  "Mythical Zoan",
  "Artificial Zoan",
  "Logia",
  "Unknown",
];

const stopWords = new Set([
  "and",
  "are",
  "can",
  "for",
  "from",
  "into",
  "that",
  "the",
  "their",
  "they",
  "this",
  "through",
  "user",
  "with",
]);

type RawObject = Record<string, unknown>;

type PipelineInput = {
  fruits: unknown[];
  characters: unknown[];
  enrichment?: FruitEnrichmentMap;
  source: CacheSource;
  generatedAt?: string;
};

type NormalizedCharacterRecord = CachedCharacter & {
  fruitId?: number;
};

export function trimText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeFruitType(value: unknown): FruitType {
  const cleaned = trimText(value).replace(/\s+/g, " ");
  return fruitTypeMap[cleaned.toLowerCase()] ?? "Unknown";
}

export function normalizeCatalogFruitType(type: unknown, zoanSubtype: unknown): FruitType {
  const normalizedSubtype = trimText(zoanSubtype).toLowerCase();
  if (normalizedSubtype === "ancient") {
    return "Ancient Zoan";
  }

  if (normalizedSubtype === "mythical") {
    return "Mythical Zoan";
  }

  return normalizeFruitType(type);
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function slugFromNames(romanName: unknown, name: unknown, fallbackId?: number): string {
  const base = trimText(romanName) || trimText(name) || (fallbackId ? `item-${fallbackId}` : "unknown");
  return slugify(base);
}

export function parseBounty(value: unknown): number | null {
  const cleaned = trimText(value).replace(/[^\d]/g, "");
  if (!cleaned) {
    return null;
  }

  const bounty = Number(cleaned);
  return Number.isSafeInteger(bounty) ? bounty : null;
}

export function normalizeNestedFruit(value: unknown): ApiFruit | null {
  const record = asObject(value);
  if (!record) {
    return null;
  }

  const id = readId(record.id);
  if (id === null) {
    return null;
  }

  const name = trimText(record.name);
  const romanName = trimText(record.roman_name);
  if (!name && !romanName) {
    return null;
  }

  return {
    id,
    name,
    roman_name: romanName,
    type: trimText(record.type),
    description: trimText(record.description),
    filename: trimText(record.filename),
    technicalFile: trimText(record.technicalFile),
  };
}

export function dedupeById<T extends { id: number }>(items: T[]): T[] {
  const byId = new Map<number, T>();
  for (const item of items) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  return [...byId.values()].sort((left, right) => left.id - right.id);
}

export function scoreFruitSimilarity(left: Fruit, right: Fruit): number {
  let score = 0;

  if (left.normalizedType === right.normalizedType) {
    score += 4;
  }

  score += overlapCount(left.abilityClasses, right.abilityClasses) * 3;
  score += overlapCount(left.tags, right.tags) * 2;
  score += overlapCount(left.combatRoles, right.combatRoles) * 2;
  score += overlapCount(descriptionKeywords(left.description), descriptionKeywords(right.description));

  return score;
}

export function applySimilarity(fruits: Fruit[]): Fruit[] {
  return fruits.map((fruit) => {
    const scored = fruits
      .filter((candidate) => candidate.id !== fruit.id)
      .map((candidate) => ({
        id: candidate.id,
        score: scoreFruitSimilarity(fruit, candidate),
      }))
      .filter((candidate) => candidate.score > 0)
      .sort((left, right) => right.score - left.score || left.id - right.id)
      .slice(0, 3)
      .map((candidate) => candidate.id);

    return {
      ...fruit,
      similarFruitIds: scored,
    };
  });
}

export function buildNormalizedCache(input: PipelineInput): NormalizedCache {
  const apiFruits = dedupeById(input.fruits.map(normalizeApiFruit).filter(isPresent));
  const rawCharacters = input.characters.map(normalizeApiCharacter).filter(isPresent);
  const crews = dedupeById(rawCharacters.map((character) => character.crew).filter(isPresent));
  const crewById = new Map(crews.map((crew) => [crew.id, crew]));

  const characters = dedupeById(
    rawCharacters.map((character) => ({
      id: character.id,
      slug: character.slug,
      name: character.name,
      job: character.job,
      bounty: character.bounty,
      bountyNumber: character.bountyNumber,
      status: character.status,
      fruitId: character.fruitId,
      crew: character.crewId ? crewById.get(character.crewId) : undefined,
    })),
  );

  const usersByFruit = new Map<number, CachedCharacter>();
  for (const character of characters) {
    if (character.fruitId && !usersByFruit.has(character.fruitId)) {
      usersByFruit.set(character.fruitId, character);
    }
  }

  const fruitsWithoutSimilarity = apiFruits.map((fruit) =>
    normalizeFruit(fruit, input.enrichment ?? {}, usersByFruit.get(fruit.id)),
  );
  const fruits = applySimilarity(fruitsWithoutSimilarity);
  const graph = buildGraph(fruits, characters, crews);

  return {
    metadata: {
      source: input.source,
      generatedAt: input.generatedAt ?? stableGeneratedAt,
      fruitCount: fruits.length,
      characterCount: characters.length,
      crewCount: crews.length,
    },
    fruits,
    characters,
    crews,
    graph,
  };
}

function normalizeApiFruit(value: unknown): ApiFruit | null {
  const record = asObject(value);
  if (!record) {
    return null;
  }

  const id = readId(record.id);
  if (id === null) {
    return null;
  }

  return {
    id,
    name: trimText(record.name),
    roman_name: trimText(record.roman_name),
    localizedName: optionalText(record.localizedName),
    type: trimText(record.type),
    zoanSubtype: readZoanSubtype(record.zoanSubtype),
    description: trimText(record.description),
    filename: trimText(record.filename),
    technicalFile: trimText(record.technicalFile),
    imageSourceUrl: optionalText(record.imageSourceUrl),
    imageCredit: optionalText(record.imageCredit),
    imageLicenseNote: optionalText(record.imageLicenseNote),
    users: readStringArray(record.users),
    awakeningStatus: optionalText(record.awakeningStatus),
    canonStatus: optionalText(record.canonStatus),
    firstAppearance: optionalText(record.firstAppearance) ?? null,
    previousUser: optionalText(record.previousUser) ?? null,
    sourcePower: readOptionalNumber(record.sourcePower),
    sourceRarity: readOptionalNumber(record.sourceRarity),
    sourceFruitId: optionalText(record.sourceFruitId),
    sourceListUrl: optionalText(record.sourceListUrl),
  };
}

function normalizeApiCharacter(value: unknown) {
  const record = asObject(value);
  if (!record) {
    return null;
  }

  const id = readId(record.id);
  const name = trimText(record.name);
  if (id === null || !name) {
    return null;
  }

  const crew = normalizeCrew(record.crew);
  const nestedFruit = normalizeNestedFruit(record.fruit);

  return {
    id,
    slug: slugFromNames(record.roman_name, name, id),
    name,
    job: optionalText(record.job),
    bounty: optionalText(record.bounty),
    bountyNumber: parseBounty(record.bounty),
    status: optionalText(record.status),
    crewId: crew?.id,
    crew,
    fruitId: nestedFruit?.id,
  };
}

function normalizeCrew(value: unknown): (CrewSummary & { id: number }) | undefined {
  const record = asObject(value);
  if (!record) {
    return undefined;
  }

  const id = readId(record.id);
  const name = trimText(record.name);
  if (id === null || !name) {
    return undefined;
  }

  return {
    id,
    slug: slugFromNames(record.roman_name, name, id),
    name,
    romanName: optionalText(record.roman_name),
    status: optionalText(record.status),
    isYonko: parseBoolean(record.is_yonko),
  };
}

function normalizeFruit(
  fruit: ApiFruit,
  enrichmentMap: FruitEnrichmentMap,
  user?: CachedCharacter,
): Fruit {
  const slug = slugFromNames(fruit.roman_name, fruit.name, fruit.id);
  const enrichment = enrichmentMap[String(fruit.id)] ?? enrichmentMap[slug] ?? {};

  return {
    id: fruit.id,
    slug,
    name: trimText(fruit.name) || trimText(fruit.roman_name) || `Fruit ${fruit.id}`,
    romanName: trimText(fruit.roman_name) || trimText(fruit.name),
    localizedName: optionalText(fruit.localizedName),
    rawType: trimText(fruit.type),
    normalizedType: normalizeCatalogFruitType(fruit.type, fruit.zoanSubtype),
    zoanSubtype: fruit.zoanSubtype ?? null,
    description: trimText(fruit.description),
    imageUrl: optionalText(fruit.filename),
    technicalImageUrl: optionalText(fruit.technicalFile),
    imageSourceUrl: optionalText(fruit.imageSourceUrl),
    imageCredit: optionalText(fruit.imageCredit),
    imageLicenseNote: optionalText(fruit.imageLicenseNote),
    user: user ? toCharacterSummary(user) : undefined,
    users: mergeUsers(fruit.users, user),
    tags: sortTextArray(enrichment.tags),
    abilityClasses: sortTextArray(enrichment.abilityClasses),
    combatRoles: sortTextArray(enrichment.combatRoles),
    weaknesses: sortTextArray(enrichment.weaknesses),
    strengths: sortTextArray(enrichment.strengths),
    awakeningStatus: enrichment.awakeningStatus ?? normalizeAwakeningStatus(fruit.awakeningStatus),
    canonStatus: enrichment.canonStatus ?? normalizeCanonStatus(fruit.canonStatus),
    firstAppearance: fruit.firstAppearance ?? null,
    previousUser: fruit.previousUser ?? null,
    sourcePower: fruit.sourcePower ?? null,
    sourceRarity: fruit.sourceRarity ?? null,
    sourceFruitId: fruit.sourceFruitId,
    sourceListUrl: fruit.sourceListUrl,
    subjectiveScores: enrichment.subjectiveScores,
    similarityVector: buildSimilarityVector(fruit, enrichment, user),
    similarFruitIds: [],
    spoiler: {
      firstKnownArc: enrichment.spoiler?.firstKnownArc,
      firstKnownChapter: enrichment.spoiler?.firstKnownChapter,
      firstKnownEpisode: enrichment.spoiler?.firstKnownEpisode,
      safeName: enrichment.spoiler?.safeName,
      safeRomanName: enrichment.spoiler?.safeRomanName,
      safeDescription: enrichment.spoiler?.safeDescription,
      sensitiveTerms: enrichment.spoiler?.sensitiveTerms,
      revealLevel: enrichment.spoiler?.revealLevel ?? "safe",
    },
  };
}

function toCharacterSummary(character: CachedCharacter): CachedCharacter {
  return {
    id: character.id,
    slug: character.slug,
    name: character.name,
    job: character.job,
    bounty: character.bounty,
    bountyNumber: character.bountyNumber,
    status: character.status,
    crew: character.crew,
  };
}

function buildSimilarityVector(
  fruit: ApiFruit,
  enrichment: FruitEnrichment,
  user?: CachedCharacter,
): number[] {
  return [
    fruitTypeVectorOrder.indexOf(normalizeCatalogFruitType(fruit.type, fruit.zoanSubtype)),
    enrichment.abilityClasses?.length ?? 0,
    enrichment.tags?.length ?? 0,
    enrichment.combatRoles?.length ?? 0,
    user?.bountyNumber ?? 0,
  ];
}

function mergeUsers(users: readonly string[] | undefined, joinedUser?: CachedCharacter): string[] {
  const values = new Set<string>();
  if (joinedUser?.name) {
    values.add(joinedUser.name);
  }

  for (const user of users ?? []) {
    const trimmed = trimText(user);
    if (trimmed && trimmed.toLowerCase() !== "unknown") {
      values.add(trimmed);
    }
  }

  return [...values].sort((left, right) => left.localeCompare(right));
}

function normalizeAwakeningStatus(value: unknown): AwakeningStatus {
  const text = trimText(value).toLowerCase().replace(/[\s-]+/g, "_");
  if (text === "awakened" || text === "confirmed") {
    return "confirmed";
  }
  if (text === "implied") {
    return "implied";
  }
  if (text === "not_awakened" || text === "not_confirmed") {
    return "not_confirmed";
  }
  return "unknown";
}

function normalizeCanonStatus(value: unknown): CanonStatus {
  const text = trimText(value).toLowerCase().replace(/[\s-]+/g, "_");
  if (text === "canon") {
    return "canon";
  }
  if (text === "non_canon" || text === "noncanon") {
    return "non_canon";
  }
  return "unknown";
}

function buildGraph(
  fruits: Fruit[],
  characters: NormalizedCharacterRecord[],
  crews: CrewSummary[],
): FruitGraph {
  const typeNodes = [...new Set(fruits.map((fruit) => fruit.normalizedType))].sort();

  const nodes = [
    ...typeNodes.map((type) => ({
      id: `type:${slugify(type)}`,
      type: "fruit_type" as const,
      label: type,
    })),
    ...fruits.map((fruit) => ({
      id: `fruit:${fruit.id}`,
      type: "fruit" as const,
      label: fruit.name,
    })),
    ...characters
      .filter((character) => character.fruitId)
      .map((character) => ({
        id: `character:${character.id}`,
        type: "character" as const,
        label: character.name,
      })),
    ...crews.map((crew) => ({
      id: `crew:${crew.id}`,
      type: "crew" as const,
      label: crew.name,
    })),
  ].sort((left, right) => left.id.localeCompare(right.id));

  const edges = [
    ...fruits.map((fruit) => ({
      id: `fruit:${fruit.id}->type:${slugify(fruit.normalizedType)}`,
      source: `fruit:${fruit.id}`,
      target: `type:${slugify(fruit.normalizedType)}`,
      relation: "belongs_to" as const,
    })),
    ...characters
      .filter((character) => character.fruitId)
      .map((character) => ({
        id: `character:${character.id}->fruit:${character.fruitId}`,
        source: `character:${character.id}`,
        target: `fruit:${character.fruitId}`,
        relation: "ate" as const,
      })),
    ...characters
      .filter((character) => character.crew)
      .map((character) => ({
        id: `character:${character.id}->crew:${character.crew?.id}`,
        source: `character:${character.id}`,
        target: `crew:${character.crew?.id}`,
        relation: "member_of" as const,
      })),
    ...fruits.flatMap((fruit) =>
      fruit.similarFruitIds
        .filter((similarId) => fruit.id < similarId)
        .map((similarId) => ({
          id: `fruit:${fruit.id}->fruit:${similarId}`,
          source: `fruit:${fruit.id}`,
          target: `fruit:${similarId}`,
          relation: "similar_to" as const,
        })),
    ),
  ].sort((left, right) => left.id.localeCompare(right.id));

  return { nodes, edges };
}

function asObject(value: unknown): RawObject | null {
  return typeof value === "object" && value !== null ? (value as RawObject) : null;
}

function readId(value: unknown): number | null {
  const id = typeof value === "number" ? value : Number(trimText(value));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function optionalText(value: unknown): string | undefined {
  const text = trimText(value);
  return text ? text : undefined;
}

function readZoanSubtype(value: unknown): ApiFruit["zoanSubtype"] {
  const text = trimText(value);
  if (text === "Standard" || text === "Ancient" || text === "Mythical") {
    return text;
  }
  return null;
}

function readStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  return value.map(trimText).filter(Boolean);
}

function readOptionalNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function parseBoolean(value: unknown): boolean | undefined {
  if (typeof value === "boolean") {
    return value;
  }

  const text = trimText(value).toLowerCase();
  if (["true", "1", "yes"].includes(text)) {
    return true;
  }

  if (["false", "0", "no"].includes(text)) {
    return false;
  }

  return undefined;
}

function sortTextArray<T extends string>(value: readonly T[] | undefined): T[] {
  return [...(value ?? [])].sort((left, right) => left.localeCompare(right));
}

function overlapCount(left: readonly string[], right: readonly string[]): number {
  const rightValues = new Set(right);
  return left.filter((value) => rightValues.has(value)).length;
}

function descriptionKeywords(description: string): string[] {
  return [
    ...new Set(
      description
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((word) => word.length > 3 && !stopWords.has(word)),
    ),
  ].sort();
}

function isPresent<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}
