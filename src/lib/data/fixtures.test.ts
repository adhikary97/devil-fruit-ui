import { describe, expect, it } from "vitest";
import {
  getFixtureCharacters,
  getFixtureCrews,
  getFixtureFruits,
  getFixtureStats,
  getFruits,
} from "./fixtures";

describe("fixture data loaders", () => {
  it("loads the generated full catalog cache when present", () => {
    const fruits = getFruits();
    const op = fruits.find((fruit) => fruit.slug === "op-op-fruit");

    expect(fruits).toHaveLength(138);
    expect(op?.imageUrl).toContain("cd-opf.pages.dev");
    expect(op?.users).toEqual(["Trafalgar D. Water Law"]);
  });

  it("loads representative fixture fruits with users joined by id", () => {
    const fruits = getFixtureFruits();
    const ope = fruits.find((fruit) => fruit.slug === "ope-ope-no-mi");
    const toki = fruits.find((fruit) => fruit.slug === "toki-toki-no-mi");

    expect(fruits).toHaveLength(5);
    expect(ope?.normalizedType).toBe("Paramecia");
    expect(ope?.user?.name).toBe("Trafalgar D. Water Law");
    expect(ope?.user?.crew?.name).toBe("Heart Pirates");
    expect(toki?.user).toBeUndefined();
  });

  it("includes required type coverage and major spoiler metadata", () => {
    const fruits = getFixtureFruits();

    expect(fruits.some((fruit) => fruit.normalizedType === "Paramecia")).toBe(true);
    expect(fruits.some((fruit) => fruit.normalizedType === "Logia")).toBe(true);
    expect(fruits.some((fruit) => fruit.normalizedType === "Zoan")).toBe(true);
    expect(
      fruits.some((fruit) => fruit.spoiler.revealLevel === "major_spoiler"),
    ).toBe(true);
  });

  it("loads crews and character summaries separately", () => {
    expect(getFixtureCrews()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ slug: "straw-hat-pirates", isYonko: true }),
      ]),
    );
    expect(getFixtureCharacters()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ slug: "monkey-d-luffy", bountyNumber: 3000000000 }),
      ]),
    );
  });

  it("builds home page stats from fixture data", () => {
    expect(getFixtureStats()).toMatchObject({
      totalFruits: 5,
      knownUsers: 4,
      missingUsers: 1,
    });
  });
});
