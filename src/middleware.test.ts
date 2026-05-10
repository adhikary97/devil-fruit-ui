import { describe, expect, it } from "vitest";
import { readFruitSlug, readGraphFocus } from "./middleware";

describe("readFruitSlug", () => {
  it("returns the decoded fruit detail slug", () => {
    expect(readFruitSlug("/fruits/ope-ope-no-mi")).toBe("ope-ope-no-mi");
  });

  it("returns null for malformed fruit detail slugs instead of throwing", () => {
    expect(readFruitSlug("/fruits/%E0%A4%A")).toBeNull();
  });

  it("ignores non-detail fruit paths", () => {
    expect(readFruitSlug("/fruits")).toBeNull();
    expect(readFruitSlug("/fruits/ope-ope-no-mi/extra")).toBeNull();
  });
});

describe("readGraphFocus", () => {
  it("returns a decoded graph focus slug", () => {
    expect(readGraphFocus(new URL("https://example.test/graph?focus=op-op-fruit"))).toBe("op-op-fruit");
  });

  it("returns null for malformed graph focus values", () => {
    expect(readGraphFocus(new URL("https://example.test/graph?focus=%E0%A4%A"))).toBeNull();
  });
});
