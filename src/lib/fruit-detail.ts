import { scoreFruitSimilarity } from "@/lib/data/pipeline";
import { formatTag } from "@/lib/explorer";
import type { AbilityClass, CombatRole, Fruit, FruitTag } from "@/lib/types";

export type SimilarFruitRecommendation = {
  fruit: Fruit;
  score: number;
  reasons: string[];
};

export type RelationshipSummary = {
  type: string;
  user: string;
  crew: string;
  similarCount: number;
  abilityClasses: string[];
};

export function findFruitBySlug(fruits: Fruit[], slugOrId: string): Fruit | null {
  const trimmed = slugOrId.trim();
  const alias = legacyFruitSlugAliases[trimmed] ?? trimmed;
  const id = Number(trimmed);

  return (
    fruits.find((fruit) => fruit.slug === alias || (Number.isSafeInteger(id) && fruit.id === id)) ??
    null
  );
}

const legacyFruitSlugAliases: Record<string, string> = {
  "ope-ope-no-mi": "op-op-fruit",
  "toki-toki-no-mi": "time-time-fruit",
};

export function getSimilarFruitRecommendations(
  fruit: Fruit,
  fruits: Fruit[],
): SimilarFruitRecommendation[] {
  const fruitById = new Map(fruits.map((candidate) => [candidate.id, candidate]));

  return fruit.similarFruitIds
    .map((id) => fruitById.get(id))
    .filter((candidate): candidate is Fruit => Boolean(candidate))
    .map((candidate) => ({
      fruit: candidate,
      score: scoreFruitSimilarity(fruit, candidate),
      reasons: buildSimilarityReasons(fruit, candidate),
    }));
}

export function buildRelationshipSummary(fruit: Fruit): RelationshipSummary {
  return {
    type: fruit.normalizedType,
    user: fruit.users.length > 0 ? fruit.users.join(", ") : fruit.user?.name ?? "No known current user",
    crew: fruit.user?.crew?.name ?? "Unassigned",
    similarCount: fruit.similarFruitIds.length,
    abilityClasses: fruit.abilityClasses.map(formatClassificationLabel),
  };
}

export function formatClassificationLabel(value: AbilityClass | CombatRole | FruitTag | string) {
  return formatTag(value);
}

function buildSimilarityReasons(left: Fruit, right: Fruit): string[] {
  const reasons: string[] = [];

  if (left.normalizedType === right.normalizedType) {
    reasons.push(`Same type: ${left.normalizedType}`);
  }

  const sharedClasses = sharedValues(left.abilityClasses, right.abilityClasses).map(
    formatClassificationLabel,
  );
  if (sharedClasses.length > 0) {
    reasons.push(`Shared ability class: ${sharedClasses.slice(0, 2).join(", ")}`);
  }

  const sharedRoles = sharedValues(left.combatRoles, right.combatRoles).map(formatClassificationLabel);
  if (sharedRoles.length > 0) {
    reasons.push(`Shared combat role: ${sharedRoles.slice(0, 2).join(", ")}`);
  }

  const sharedTags = sharedValues(left.tags, right.tags).map(formatClassificationLabel);
  if (sharedTags.length > 0) {
    reasons.push(`Shared tag: ${sharedTags.slice(0, 2).join(", ")}`);
  }

  return reasons.length > 0 ? reasons : ["Related by description keywords"];
}

function sharedValues<T extends string>(left: readonly T[], right: readonly T[]): T[] {
  const rightValues = new Set(right);
  return left.filter((value) => rightValues.has(value));
}
