import type {
  AbilityClass,
  AwakeningStatus,
  CanonStatus,
  CombatRole,
  FruitEnrichmentMap,
  FruitTag,
  RevealLevel,
  SubjectiveComparisonScores,
} from "@/lib/types";

const abilityClasses: AbilityClass[] = [
  "body_modification",
  "elemental_transformation",
  "animal_transformation",
  "mythical_transformation",
  "substance_generation",
  "environment_manipulation",
  "spatial_manipulation",
  "soul_manipulation",
  "time_or_age_manipulation",
  "gravity_manipulation",
  "healing",
  "control",
  "summoning",
  "conceptual_hax",
  "utility",
];

const combatRoles: CombatRole[] = [
  "offense",
  "defense",
  "mobility",
  "support",
  "battlefield_control",
  "assassination",
  "crowd_control",
  "recon",
  "healing",
  "utility",
];

const fruitTags: FruitTag[] = [
  "awakening_confirmed",
  "high_destructive_power",
  "high_utility",
  "rare",
  "mythical",
  "ancient",
  "elemental",
  "body_based",
  "medical",
  "spatial",
  "soul",
  "toon_force",
  "weather",
  "poison",
  "gravity",
  "ice",
  "fire",
  "lightning",
  "darkness",
];

const awakeningStatuses: AwakeningStatus[] = ["confirmed", "implied", "not_confirmed", "unknown"];
const canonStatuses: CanonStatus[] = ["canon", "non_canon", "unknown"];
const revealLevels: RevealLevel[] = ["safe", "moderate_spoiler", "major_spoiler"];
const scoreKeys: Array<keyof SubjectiveComparisonScores> = [
  "offense",
  "defense",
  "mobility",
  "utility",
  "range",
  "battlefieldControl",
  "complexity",
  "narrativeImpact",
];

export function validateFruitEnrichmentMap(value: unknown): string[] {
  if (!isRecord(value)) {
    return ["Enrichment root must be an object"];
  }

  const errors: string[] = [];
  for (const [key, entry] of Object.entries(value as FruitEnrichmentMap)) {
    if (!isRecord(entry)) {
      errors.push(`${key}: entry must be an object`);
      continue;
    }

    validateEnumArray(errors, key, "tags", entry.tags, fruitTags);
    validateEnumArray(errors, key, "abilityClasses", entry.abilityClasses, abilityClasses);
    validateEnumArray(errors, key, "combatRoles", entry.combatRoles, combatRoles);
    validateStringArray(errors, key, "strengths", entry.strengths);
    validateStringArray(errors, key, "weaknesses", entry.weaknesses);
    validateEnum(errors, key, "awakeningStatus", entry.awakeningStatus, awakeningStatuses);
    validateEnum(errors, key, "canonStatus", entry.canonStatus, canonStatuses);
    validateScores(errors, key, entry.subjectiveScores);

    if (entry.spoiler !== undefined) {
      if (!isRecord(entry.spoiler)) {
        errors.push(`${key}.spoiler: must be an object`);
      } else {
        validateEnum(errors, `${key}.spoiler`, "revealLevel", entry.spoiler.revealLevel, revealLevels);
        validateOptionalNumber(errors, `${key}.spoiler`, "firstKnownChapter", entry.spoiler.firstKnownChapter);
        validateOptionalNumber(errors, `${key}.spoiler`, "firstKnownEpisode", entry.spoiler.firstKnownEpisode);
        validateOptionalString(errors, `${key}.spoiler`, "firstKnownArc", entry.spoiler.firstKnownArc);
        validateOptionalString(errors, `${key}.spoiler`, "safeName", entry.spoiler.safeName);
        validateOptionalString(errors, `${key}.spoiler`, "safeRomanName", entry.spoiler.safeRomanName);
        validateOptionalString(errors, `${key}.spoiler`, "safeDescription", entry.spoiler.safeDescription);
        validateStringArray(errors, `${key}.spoiler`, "sensitiveTerms", entry.spoiler.sensitiveTerms);
      }
    } else {
      errors.push(`${key}: spoiler metadata is required`);
    }
  }

  return errors;
}

function validateEnum<T extends string>(
  errors: string[],
  key: string,
  field: string,
  value: unknown,
  allowed: readonly T[],
) {
  if (value === undefined) {
    return;
  }
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    errors.push(`${key}.${field}: invalid value ${JSON.stringify(value)}`);
  }
}

function validateEnumArray<T extends string>(
  errors: string[],
  key: string,
  field: string,
  value: unknown,
  allowed: readonly T[],
) {
  if (value === undefined) {
    return;
  }
  if (!Array.isArray(value)) {
    errors.push(`${key}.${field}: must be an array`);
    return;
  }
  for (const item of value) {
    if (typeof item !== "string" || !allowed.includes(item as T)) {
      errors.push(`${key}.${field}: invalid value ${JSON.stringify(item)}`);
    }
  }
}

function validateStringArray(errors: string[], key: string, field: string, value: unknown) {
  if (value === undefined) {
    return;
  }
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    errors.push(`${key}.${field}: must be an array of strings`);
  }
}

function validateOptionalString(errors: string[], key: string, field: string, value: unknown) {
  if (value !== undefined && typeof value !== "string") {
    errors.push(`${key}.${field}: must be a string`);
  }
}

function validateOptionalNumber(errors: string[], key: string, field: string, value: unknown) {
  if (
    value !== undefined &&
    (!Number.isSafeInteger(value) || Number(value) < 0)
  ) {
    errors.push(`${key}.${field}: must be a non-negative integer`);
  }
}

function validateScores(errors: string[], key: string, value: unknown) {
  if (value === undefined) {
    errors.push(`${key}.subjectiveScores: scores are required`);
    return;
  }
  if (!isRecord(value)) {
    errors.push(`${key}.subjectiveScores: must be an object`);
    return;
  }
  for (const scoreKey of scoreKeys) {
    const score = value[scoreKey];
    if (!Number.isSafeInteger(score) || Number(score) < 1 || Number(score) > 5) {
      errors.push(`${key}.subjectiveScores.${scoreKey}: must be an integer from 1 to 5`);
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
