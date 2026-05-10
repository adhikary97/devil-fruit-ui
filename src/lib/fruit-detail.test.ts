import { describe, expect, it } from "vitest";
import { getFruits } from "@/lib/data/fixtures";
import {
  buildRelationshipSummary,
  findFruitBySlug,
  getSimilarFruitRecommendations,
} from "@/lib/fruit-detail";

describe("fruit detail utilities", () => {
  it("looks up fruits by slug and numeric route id", () => {
    const fruits = getFruits();
    const op = findFruitBySlug(fruits, "op-op-fruit");

    expect(findFruitBySlug(fruits, "ope-ope-no-mi")?.name).toBe("Op-Op Fruit");
    expect(op).toBeDefined();
    expect(findFruitBySlug(fruits, String(op!.id))?.slug).toBe("op-op-fruit");
  });

  it("returns null for missing detail route slugs", () => {
    expect(findFruitBySlug(getFruits(), "not-a-real-fruit")).toBeNull();
  });

  it("uses cached similarity ordering and exposes reasons", () => {
    const fruits = getFruits();
    const ope = findFruitBySlug(fruits, "ope-ope-no-mi");

    expect(ope).toBeDefined();
    const recommendations = getSimilarFruitRecommendations(ope!, fruits);

    expect(recommendations.map((item) => item.fruit.slug)).toEqual([
      "age-age-fruit",
      "berry-berry-fruit",
      "time-time-fruit",
    ]);
    expect(recommendations[0].score).toBeGreaterThan(0);
    expect(recommendations[0].reasons.length).toBeGreaterThan(0);
  });

  it("builds a graph-ready relationship summary", () => {
    const ope = findFruitBySlug(getFruits(), "ope-ope-no-mi");

    expect(buildRelationshipSummary(ope!)).toMatchObject({
      type: "Paramecia",
      user: "Trafalgar D. Water Law",
      crew: "Heart Pirates",
      similarCount: 3,
    });
  });
});
