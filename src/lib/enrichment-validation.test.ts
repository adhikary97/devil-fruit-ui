import { describe, expect, it } from "vitest";
import enrichment from "../../data/enrichment/fruits.json";
import { validateFruitEnrichmentMap } from "@/lib/enrichment-validation";

describe("enrichment validation", () => {
  it("accepts the checked-in fruit enrichment", () => {
    expect(validateFruitEnrichmentMap(enrichment)).toEqual([]);
  });

  it("rejects invalid enum values and score ranges", () => {
    const errors = validateFruitEnrichmentMap({
      "bad-fruit": {
        tags: ["not_a_real_tag"],
        abilityClasses: ["not_a_real_class"],
        combatRoles: ["utility"],
        strengths: ["Strong"],
        weaknesses: ["Weak"],
        awakeningStatus: "definitely",
        canonStatus: "canon",
        subjectiveScores: {
          offense: 7,
          defense: 3,
          mobility: 3,
          utility: 3,
          range: 3,
          battlefieldControl: 3,
          complexity: 3,
          narrativeImpact: 3,
        },
        spoiler: {
          revealLevel: "unsafe",
        },
      },
    });

    expect(errors).toEqual(
      expect.arrayContaining([
        'bad-fruit.tags: invalid value "not_a_real_tag"',
        'bad-fruit.abilityClasses: invalid value "not_a_real_class"',
        'bad-fruit.awakeningStatus: invalid value "definitely"',
        "bad-fruit.subjectiveScores.offense: must be an integer from 1 to 5",
        'bad-fruit.spoiler.revealLevel: invalid value "unsafe"',
      ]),
    );
  });
});
