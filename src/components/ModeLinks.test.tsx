import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ModeLinks } from "./ModeLinks";

describe("ModeLinks", () => {
  it("renders links for the three primary app modes", () => {
    render(<ModeLinks />);

    expect(screen.getByRole("link", { name: /Explorer/i })).toHaveAttribute(
      "href",
      "/fruits",
    );
    expect(screen.getByRole("link", { name: /Fruit Galaxy/i })).toHaveAttribute(
      "href",
      "/graph",
    );
    expect(screen.getByRole("link", { name: /Compare/i })).toHaveAttribute(
      "href",
      "/compare",
    );
  });
});
