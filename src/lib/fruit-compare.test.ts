import { describe, expect, it } from "vitest";
import { getFixtureFruits } from "@/lib/data/fixtures";
import {
  addFruitToSelection,
  buildComparisonFruits,
  buildComparisonMatrix,
  buildComparisonSummary,
  formatScore,
  parseCompareFruitParam,
  removeFruitFromSelection,
  resolveCompareSelection,
} from "./fruit-compare";

describe("fruit comparison utilities", () => {
  it("parses comma-separated id and slug query values", () => {
    expect(parseCompareFruitParam("1,ope-ope-no-mi,moku-moku-no-mi")).toEqual([
      "1",
      "ope-ope-no-mi",
      "moku-moku-no-mi",
    ]);
    expect(parseCompareFruitParam(["1,2", "toki-toki-no-mi"])).toEqual([
      "1",
      "2",
      "toki-toki-no-mi",
    ]);
  });

  it("ignores malformed percent-encoded query tokens", () => {
    expect(parseCompareFruitParam("%E0%A4%A")).toEqual([]);
    expect(parseCompareFruitParam("%25E0%25A4%25A,1")).toEqual(["1"]);
    expect(parseCompareFruitParam("ope-ope-no-mi,%E0%A4%A,2")).toEqual([
      "ope-ope-no-mi",
      "2",
    ]);
  });

  it("resolves valid compare selections uniquely and caps them at four", () => {
    const fruits = getFixtureFruits();
    const selected = resolveCompareSelection(fruits, [
      "1",
      "ope-ope-no-mi",
      "moku-moku-no-mi",
      "hito-hito-no-mi-model-nika",
      "inu-inu-no-mi-model-jackal",
      "toki-toki-no-mi",
      "missing",
    ]);

    expect(selected.map((fruit) => fruit.id)).toEqual([1, 2, 3, 4]);
  });

  it("enforces add/remove selection constraints", () => {
    expect(addFruitToSelection([1, 2], 3)).toEqual([1, 2, 3]);
    expect(addFruitToSelection([1, 2], 2)).toEqual([1, 2]);
    expect(addFruitToSelection([1, 2, 3, 4], 5)).toEqual([1, 2, 3, 4]);
    expect(removeFruitFromSelection([1, 2, 3], 2)).toEqual([1, 3]);
  });

  it("builds matrix rows and explicitly labels subjective score display", () => {
    const comparisons = buildComparisonFruits(getFixtureFruits().slice(0, 2));
    const rows = buildComparisonMatrix(comparisons);

    expect(rows.map((row) => row.label)).toContain("Narrative impact");
    expect(rows.find((row) => row.label === "Known user")?.values).toContain(
      "Trafalgar D. Water Law",
    );
    expect(formatScore(comparisons[0].scoreProfile.utility)).toMatch(/curated subjective/);
  });

  it("summarizes ability overlap and type spread", () => {
    const fruits = getFixtureFruits();
    const summary = buildComparisonSummary([fruits[0], fruits[4]]);

    expect(summary.typeSummary).toBe("All selected fruits are Paramecia.");
    expect(summary.sharedCombatRoles).toEqual(expect.arrayContaining(["Support", "Utility"]));
    expect(summary.sharedTags).toEqual(expect.arrayContaining(["High Utility", "Rare"]));
  });
});
