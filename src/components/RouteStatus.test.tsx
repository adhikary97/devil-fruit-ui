import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RouteStatus } from "./RouteStatus";

describe("RouteStatus", () => {
  it("renders loading states as polite status messages", () => {
    render(
      <RouteStatus
        message="Loading cache-backed route data."
        title="Loading Fruit Grid"
        variant="loading"
      />,
    );

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("heading", { name: "Loading Fruit Grid" })).toBeInTheDocument();
    expect(status).toHaveTextContent("Loading cache-backed route data.");
  });

  it("renders error states with a recovery link", () => {
    render(
      <RouteStatus
        actionHref="/fruits"
        actionLabel="Back to fruit grid"
        message="The route could not render."
        title="Route unavailable"
        variant="error"
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("The route could not render.");
    expect(screen.getByRole("link", { name: "Back to fruit grid" })).toHaveAttribute(
      "href",
      "/fruits",
    );
  });
});
