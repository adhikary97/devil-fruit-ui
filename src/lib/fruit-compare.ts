import { formatBounty, formatTag } from "@/lib/explorer";
import type { CombatRole, Fruit } from "@/lib/types";

export const MIN_COMPARE_FRUITS = 2;
export const MAX_COMPARE_FRUITS = 4;

export type RadarDimension =
  | "offense"
  | "defense"
  | "mobility"
  | "utility"
  | "range"
  | "battlefieldControl"
  | "complexity"
  | "narrativeImpact";

export type ComparisonScoreProfile = Record<RadarDimension, number>;

export type ComparisonFruit = {
  fruit: Fruit;
  primaryPower: string;
  range: string;
  mobility: string;
  defense: string;
  offense: string;
  utility: string;
  narrativeImpact: string;
  scoreProfile: ComparisonScoreProfile;
};

export type ComparisonSummary = {
  sharedAbilityClasses: string[];
  sharedCombatRoles: string[];
  sharedTags: string[];
  typeSummary: string;
};

export type ComparisonMatrixRow = {
  label: string;
  values: string[];
};

export const radarDimensions: Array<{ key: RadarDimension; label: string }> = [
  { key: "offense", label: "Offense" },
  { key: "defense", label: "Defense" },
  { key: "mobility", label: "Mobility" },
  { key: "utility", label: "Utility" },
  { key: "range", label: "Range" },
  { key: "battlefieldControl", label: "Battlefield Control" },
  { key: "complexity", label: "Complexity" },
  { key: "narrativeImpact", label: "Narrative Impact" },
];

export function parseCompareFruitParam(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value.join(",") : value;

  return String(raw ?? "")
    .split(",")
    .map(decodeCompareToken)
    .filter((token): token is string => Boolean(token));
}

function decodeCompareToken(part: string): string | null {
  try {
    const decoded = decodeURIComponent(part);
    if (decoded.includes("%")) {
      decodeURIComponent(decoded);
    }

    return decoded.trim() || null;
  } catch {
    return null;
  }
}

export function resolveCompareSelection(fruits: Fruit[], requested: string[]): Fruit[] {
  const selected: Fruit[] = [];
  const seen = new Set<number>();

  for (const token of requested) {
    const match = findFruitForComparison(fruits, token);
    if (!match || seen.has(match.id)) {
      continue;
    }

    selected.push(match);
    seen.add(match.id);

    if (selected.length === MAX_COMPARE_FRUITS) {
      break;
    }
  }

  return selected;
}

export function addFruitToSelection(
  currentIds: number[],
  fruitId: number,
  max = MAX_COMPARE_FRUITS,
): number[] {
  if (currentIds.includes(fruitId) || currentIds.length >= max) {
    return currentIds;
  }

  return [...currentIds, fruitId];
}

export function removeFruitFromSelection(currentIds: number[], fruitId: number): number[] {
  return currentIds.filter((id) => id !== fruitId);
}

export function buildComparisonFruits(fruits: Fruit[]): ComparisonFruit[] {
  return fruits.map((fruit) => {
    const scoreProfile = buildScoreProfile(fruit);

    return {
      fruit,
      primaryPower: formatPrimaryPower(fruit),
      range: describeRange(scoreProfile.range),
      mobility: describeDimension(scoreProfile.mobility),
      defense: describeDimension(scoreProfile.defense),
      offense: describeDimension(scoreProfile.offense),
      utility: describeDimension(scoreProfile.utility),
      narrativeImpact: describeNarrativeImpact(scoreProfile.narrativeImpact),
      scoreProfile,
    };
  });
}

export function buildComparisonMatrix(comparisons: ComparisonFruit[]): ComparisonMatrixRow[] {
  return [
    { label: "Name", values: comparisons.map(({ fruit }) => fruit.name) },
    { label: "Type", values: comparisons.map(({ fruit }) => fruit.normalizedType) },
    {
      label: "Known user",
      values: comparisons.map(({ fruit }) => formatFruitUsers(fruit)),
    },
    {
      label: "Crew",
      values: comparisons.map(({ fruit }) => fruit.user?.crew?.name ?? "Unassigned"),
    },
    { label: "Primary power", values: comparisons.map(({ primaryPower }) => primaryPower) },
    { label: "Range", values: comparisons.map(({ range }) => range) },
    { label: "Mobility", values: comparisons.map(({ mobility }) => mobility) },
    { label: "Defense", values: comparisons.map(({ defense }) => defense) },
    { label: "Offense", values: comparisons.map(({ offense }) => offense) },
    { label: "Utility", values: comparisons.map(({ utility }) => utility) },
    {
      label: "Awakening status",
      values: comparisons.map(({ fruit }) => formatTag(fruit.awakeningStatus)),
    },
    {
      label: "Weaknesses",
      values: comparisons.map(({ fruit }) => fruit.weaknesses.join("; ") || "No weaknesses enriched"),
    },
    {
      label: "Narrative impact",
      values: comparisons.map(({ narrativeImpact }) => narrativeImpact),
    },
  ];
}

export function buildComparisonSummary(fruits: Fruit[]): ComparisonSummary {
  const sharedAbilityClasses = sharedValues(fruits.map((fruit) => fruit.abilityClasses)).map(formatTag);
  const sharedCombatRoles = sharedValues(fruits.map((fruit) => fruit.combatRoles)).map(formatTag);
  const sharedTags = sharedValues(fruits.map((fruit) => fruit.tags)).map(formatTag);
  const types = [...new Set(fruits.map((fruit) => fruit.normalizedType))];

  return {
    sharedAbilityClasses,
    sharedCombatRoles,
    sharedTags,
    typeSummary:
      types.length === 1
        ? `All selected fruits are ${types[0]}.`
        : `Type spread: ${types.join(", ")}.`,
  };
}

export function buildScoreProfile(fruit: Fruit): ComparisonScoreProfile {
  if (fruit.subjectiveScores && Object.keys(fruit.subjectiveScores).length > 0) {
    return {
      offense: clampScore(fruit.subjectiveScores.offense ?? 1),
      defense: clampScore(fruit.subjectiveScores.defense ?? 1),
      mobility: clampScore(fruit.subjectiveScores.mobility ?? 1),
      utility: clampScore(fruit.subjectiveScores.utility ?? 1),
      range: clampScore(fruit.subjectiveScores.range ?? 1),
      battlefieldControl: clampScore(fruit.subjectiveScores.battlefieldControl ?? 1),
      complexity: clampScore(fruit.subjectiveScores.complexity ?? 1),
      narrativeImpact: clampScore(fruit.subjectiveScores.narrativeImpact ?? 1),
    };
  }

  const vector = fruit.similarityVector ?? [];
  const roleSet = new Set<CombatRole>(fruit.combatRoles);
  const classSet = new Set(fruit.abilityClasses);
  const tagSet = new Set(fruit.tags);

  const offense = clampScore(
    (vector[0] ?? 1) +
      scoreIf(roleSet.has("offense"), 2) +
      scoreIf(tagSet.has("high_destructive_power"), 1),
  );
  const defense = clampScore(
    (vector[1] ?? 1) +
      scoreIf(roleSet.has("defense"), 2) +
      scoreIf(fruit.normalizedType === "Logia", 1),
  );
  const mobility = clampScore(
    (vector[2] ?? 1) +
      scoreIf(roleSet.has("mobility"), 2) +
      scoreIf(classSet.has("time_or_age_manipulation"), 1),
  );
  const utility = clampScore(
    (vector[3] ?? 1) +
      scoreIf(roleSet.has("utility") || roleSet.has("support"), 2) +
      scoreIf(tagSet.has("high_utility"), 1),
  );
  const range = clampScore(
    2 +
      scoreIf(roleSet.has("battlefield_control") || roleSet.has("crowd_control"), 1) +
      scoreIf(classSet.has("environment_manipulation") || classSet.has("spatial_manipulation"), 1) +
      scoreIf(classSet.has("time_or_age_manipulation"), 2),
  );
  const battlefieldControl = clampScore(
    1 +
      scoreIf(roleSet.has("battlefield_control"), 3) +
      scoreIf(roleSet.has("crowd_control"), 2) +
      scoreIf(classSet.has("control") || classSet.has("spatial_manipulation"), 1),
  );
  const complexity = clampScore(
    1 +
      Math.min(3, fruit.abilityClasses.length) +
      scoreIf(classSet.has("conceptual_hax") || classSet.has("spatial_manipulation"), 1),
  );
  const narrativeImpact = clampScore(
    1 +
      scoreIf(fruit.spoiler.revealLevel === "major_spoiler", 3) +
      scoreIf(fruit.spoiler.revealLevel === "moderate_spoiler", 2) +
      scoreIf(fruit.user?.bountyNumber && fruit.user.bountyNumber >= 1_000_000_000, 1) +
      scoreIf(tagSet.has("rare") || tagSet.has("mythical"), 1),
  );

  return {
    offense,
    defense,
    mobility,
    utility,
    range,
    battlefieldControl,
    complexity,
    narrativeImpact,
  };
}

export function formatScore(score: number): string {
  return `${score}/5 curated subjective`;
}

function findFruitForComparison(fruits: Fruit[], token: string): Fruit | undefined {
  const normalizedToken = (legacyCompareAliases[token.toLowerCase()] ?? token).toLowerCase();
  const numericId = Number(token);

  return fruits.find(
    (fruit) =>
      fruit.slug.toLowerCase() === normalizedToken ||
      fruit.id === numericId ||
      fruit.name.toLowerCase() === normalizedToken ||
      fruit.localizedName?.toLowerCase() === normalizedToken ||
      fruit.romanName.toLowerCase() === normalizedToken,
  );
}

const legacyCompareAliases: Record<string, string> = {
  "ope-ope-no-mi": "op-op-fruit",
  "toki-toki-no-mi": "time-time-fruit",
};

function formatPrimaryPower(fruit: Fruit): string {
  const classes = fruit.abilityClasses.map(formatTag);

  if (classes.length > 0) {
    return classes.slice(0, 2).join(" + ");
  }

  return fruit.description.split(".")[0] || "Unclassified";
}

function describeDimension(score: number): string {
  if (score >= 5) {
    return `Exceptional (${formatScore(score)})`;
  }
  if (score >= 4) {
    return `High (${formatScore(score)})`;
  }
  if (score >= 3) {
    return `Moderate (${formatScore(score)})`;
  }
  return `Limited (${formatScore(score)})`;
}

function describeRange(score: number): string {
  if (score >= 5) {
    return `Strategic or long-range (${formatScore(score)})`;
  }
  if (score >= 4) {
    return `Wide area (${formatScore(score)})`;
  }
  if (score >= 3) {
    return `Mid-range (${formatScore(score)})`;
  }
  return `Close-range (${formatScore(score)})`;
}

function describeNarrativeImpact(score: number): string {
  if (score >= 5) {
    return `Series-shaping (${formatScore(score)})`;
  }
  if (score >= 4) {
    return `Major arc impact (${formatScore(score)})`;
  }
  if (score >= 3) {
    return `Notable tactical impact (${formatScore(score)})`;
  }
  return `Localized impact (${formatScore(score)})`;
}

function sharedValues<T extends string>(lists: T[][]): T[] {
  if (lists.length < MIN_COMPARE_FRUITS) {
    return [];
  }

  const [first, ...rest] = lists;
  return [...new Set(first)].filter((value) => rest.every((list) => list.includes(value)));
}

function scoreIf(condition: unknown, value: number): number {
  return condition ? value : 0;
}

function clampScore(value: number): number {
  return Math.max(1, Math.min(5, Math.round(value)));
}

export function formatUserPowerContext(fruit: Fruit): string {
  const user = formatFruitUsers(fruit);
  const crew = fruit.user?.crew?.name ?? "Unassigned";
  const bounty = formatBounty(fruit.user?.bountyNumber);

  return `${user} / ${crew} / bounty ${bounty}`;
}

function formatFruitUsers(fruit: Fruit): string {
  return fruit.users.length > 0
    ? fruit.users.join(", ")
    : fruit.user?.name ?? "No known current user";
}
