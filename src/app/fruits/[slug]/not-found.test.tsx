import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FruitNotFound from "./not-found";

describe("fruit detail not-found route", () => {
  it("shows a clear not-found state for unknown fruit slugs", () => {
    render(<FruitNotFound />);

    expect(screen.getByRole("heading", { name: "Fruit not found" })).toBeInTheDocument();
    expect(screen.getByText("This slug is not available in the current cache or fixture data."))
      .toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to fruit grid" })).toHaveAttribute(
      "href",
      "/fruits",
    );
  });
});
