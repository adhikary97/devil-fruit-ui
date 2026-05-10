import { describe, expect, it } from "vitest";
import { getCharacters, getCrews, getFruits } from "@/lib/data/fixtures";
import {
  buildFruitGalaxyGraph,
  defaultFruitGalaxyFilters,
  filterFruitGalaxyGraph,
  resolveFocusFruit,
} from "@/lib/fruit-graph";

describe("focused Fruit Galaxy graph data", () => {
  it("builds a radial neighborhood for the focused fruit", () => {
    const graph = buildFruitGalaxyGraph({
      fruits: getFruits(),
      characters: getCharacters(),
      crews: getCrews(),
      focusSlug: "op-op-fruit",
    });

    expect(graph.focus).toMatchObject({ slug: "op-op-fruit", label: "Op-Op Fruit" });
    expect(graph.nodes.some((node) => node.id === "fruit:81" && node.detail.relationToFocus === "focus"))
      .toBe(true);
    expect(graph.nodes.some((node) => node.id === "user:trafalgar-d-water-law" && node.group === "user"))
      .toBe(true);
    expect(graph.nodes.some((node) => node.id === "crew:2" && node.group === "crew")).toBe(true);
    expect(graph.nodes.some((node) => node.id === "type:paramecia" && node.group === "type")).toBe(true);
    expect(graph.nodes.some((node) => node.id === "ability:spatial_manipulation")).toBe(true);
    expect(graph.nodes.some((node) => node.id === "fruit:123" && node.detail.canFocus)).toBe(true);

    expect(graph.edges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: "fruit:81", target: "user:trafalgar-d-water-law", relation: "used_by" }),
        expect.objectContaining({ source: "fruit:81", target: "crew:2", relation: "crew" }),
        expect.objectContaining({ source: "fruit:81", target: "type:paramecia", relation: "typed_as" }),
        expect.objectContaining({ source: "fruit:81", target: "ability:spatial_manipulation", relation: "classified_as" }),
        expect.objectContaining({ source: "fruit:81", target: "fruit:123", relation: "similar_to" }),
      ]),
    );
  });

  it("creates source-user nodes even when there is no joined character profile", () => {
    const graph = buildFruitGalaxyGraph({
      fruits: getFruits(),
      characters: getCharacters(),
      crews: getCrews(),
      focusSlug: "age-age-fruit",
    });

    const sourceUser = graph.nodes.find((node) => node.id === "user:jewelry-bonney");
    expect(sourceUser).toBeDefined();
    expect(sourceUser?.detail.subheading).toBe("Source-listed Devil Fruit user");
    expect(sourceUser?.detail.facts).toEqual(
      expect.arrayContaining([expect.objectContaining({ label: "Bounty", value: "Unknown" })]),
    );
  });

  it("filters focused relationships without removing the focus node", () => {
    const graph = buildFruitGalaxyGraph({
      fruits: getFruits(),
      characters: getCharacters(),
      crews: getCrews(),
      focusSlug: "op-op-fruit",
    });

    const withoutSimilar = filterFruitGalaxyGraph(graph, {
      relationships: defaultFruitGalaxyFilters.relationships.filter((relationship) => relationship !== "similar"),
    });

    expect(withoutSimilar.nodes.some((node) => node.detail.relationToFocus === "focus")).toBe(true);
    expect(withoutSimilar.nodes.some((node) => node.detail.relationToFocus === "similar")).toBe(false);
    expect(withoutSimilar.edges.some((edge) => edge.relation === "similar_to")).toBe(false);
  });

  it("falls back deterministically when focus is missing or invalid", () => {
    expect(resolveFocusFruit(getFruits(), "not-a-real-fruit").slug).toBe("op-op-fruit");
    expect(resolveFocusFruit(getFruits(), null).slug).toBe("op-op-fruit");
  });
});
