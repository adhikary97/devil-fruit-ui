import { describe, expect, it } from "vitest";
import {
  buildNormalizedCache,
  normalizeFruitType,
  normalizeNestedFruit,
  parseBounty,
  scoreFruitSimilarity,
  slugFromNames,
  trimText,
} from "./pipeline";

describe("data pipeline normalization", () => {
  it("normalizes whitespace, fruit types, slugs, bounties, and empty nested fruits", () => {
    expect(trimText("  Ope Ope no Mi \n")).toBe("Ope Ope no Mi");
    expect(normalizeFruitType(" Zoan Antique ")).toBe("Ancient Zoan");
    expect(normalizeFruitType("Zoan Mythique")).toBe("Mythical Zoan");
    expect(normalizeFruitType("Smile")).toBe("Artificial Zoan");
    expect(normalizeFruitType("")).toBe("Unknown");
    expect(slugFromNames(" Gomu Gomu no Mi!! ", "ignored")).toBe("gomu-gomu-no-mi");
    expect(parseBounty("฿ 3,000,000,000")).toBe(3000000000);
    expect(parseBounty("unknown")).toBeNull();
    expect(normalizeNestedFruit({})).toBeNull();
    expect(normalizeNestedFruit({ id: 4, name: " Inu Inu no Mi " })?.name).toBe("Inu Inu no Mi");
  });

  it("deduplicates, joins characters to fruits, merges enrichment, and scores similarity", () => {
    const cache = buildNormalizedCache({
      source: "api",
      fruits: [
        {
          id: 10,
          name: "  Mera Mera no Mi ",
          roman_name: "Mera Mera no Mi",
          type: "Logia",
          description: "Creates and transforms into fire.",
          filename: "fire.png",
          technicalFile: "",
        },
        {
          id: 10,
          name: "Duplicate Mera",
          roman_name: "Duplicate Mera",
          type: "Logia",
          description: "Duplicate should be ignored.",
          filename: "",
          technicalFile: "",
        },
        {
          id: 11,
          name: "Magu Magu no Mi",
          roman_name: "Magu Magu no Mi",
          type: "Logia",
          description: "Creates and transforms into magma fire.",
          filename: "",
          technicalFile: "",
        },
      ],
      characters: [
        {
          id: 100,
          name: "Portgas D. Ace",
          job: "Commander",
          bounty: "550,000,000",
          status: "deceased",
          crew: {
            id: 200,
            name: "Whitebeard Pirates",
            description: "",
            status: "inactive",
            number: "",
            roman_name: "Shirohige Kaizokudan",
            total_prime: "",
            is_yonko: "true",
          },
          fruit: { id: 10, name: "Mera Mera no Mi" },
        },
        {
          id: 100,
          name: "Duplicate Ace",
          job: "",
          bounty: "",
          status: "",
          crew: null,
          fruit: null,
        },
      ],
      enrichment: {
        "10": {
          tags: ["fire", "elemental"],
          abilityClasses: ["elemental_transformation", "substance_generation"],
          combatRoles: ["offense", "mobility"],
          strengths: ["High destructive pressure"],
          awakeningStatus: "unknown",
          canonStatus: "canon",
          spoiler: { revealLevel: "safe" },
        },
        "11": {
          tags: ["fire", "elemental"],
          abilityClasses: ["elemental_transformation", "substance_generation"],
          combatRoles: ["offense"],
          canonStatus: "canon",
        },
      },
    });

    expect(cache.fruits).toHaveLength(2);
    expect(cache.characters).toHaveLength(1);
    expect(cache.crews).toHaveLength(1);

    const mera = cache.fruits.find((fruit) => fruit.slug === "mera-mera-no-mi");
    const magu = cache.fruits.find((fruit) => fruit.slug === "magu-magu-no-mi");

    expect(mera).toMatchObject({
      name: "Mera Mera no Mi",
      normalizedType: "Logia",
      user: {
        name: "Portgas D. Ace",
        bountyNumber: 550000000,
        crew: { name: "Whitebeard Pirates", isYonko: true },
      },
      spoiler: { revealLevel: "safe" },
    });
    expect(mera?.similarFruitIds).toEqual([11]);
    expect(magu?.similarFruitIds).toEqual([10]);
    expect(scoreFruitSimilarity(mera!, magu!)).toBeGreaterThan(0);
  });
});
