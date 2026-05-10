import { describe, expect, it } from "vitest";
import { safeDecodeURIComponent } from "./url";

describe("safeDecodeURIComponent", () => {
  it("decodes valid encoded route segments", () => {
    expect(safeDecodeURIComponent("ope%20ope")).toBe("ope ope");
  });

  it("returns null for malformed percent-encoded route segments", () => {
    expect(safeDecodeURIComponent("%E0%A4%A")).toBeNull();
  });
});
