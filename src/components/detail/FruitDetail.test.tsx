import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getFruits } from "@/lib/data/fixtures";
import { findFruitBySlug, getSimilarFruitRecommendations } from "@/lib/fruit-detail";
import { FruitDetail, FruitUserCard, SimilarFruits } from "./FruitDetail";

describe("FruitDetail components", () => {
  it("renders classification, user, relationship, portrait, and similar fruit sections", () => {
    const fruits = getFruits();
    const fruit = findFruitBySlug(fruits, "ope-ope-no-mi");

    expect(fruit).toBeDefined();
    render(<FruitDetail fruit={fruit!} similarFruits={getSimilarFruitRecommendations(fruit!, fruits)} />);

    expect(screen.getByRole("heading", { name: "Op-Op Fruit" })).toBeInTheDocument();
    expect(screen.getAllByText("Paramecia").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Power classification" })).toBeInTheDocument();
    expect(screen.getAllByText("Spatial Manipulation").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Battlefield Control").length).toBeGreaterThan(0);
    expect(screen.getByText("Awakening status")).toBeInTheDocument();
    expect(screen.getByText("Moderate Spoiler")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Trafalgar D. Water Law" })).toBeInTheDocument();
    expect(screen.getByText("Character profile target: /characters/trafalgar-d-water-law"))
      .toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Trafalgar D. Water Law portrait from One Piece Wiki" }),
    ).toHaveAttribute("src", expect.stringContaining("Trafalgar_D._Water_Law_Anime_Post_Timeskip_Infobox.png"));
    expect(screen.getByRole("link", { name: "One Piece Wiki portrait" }))
      .toHaveAttribute("href", "https://onepiece.fandom.com/wiki/Trafalgar_D._Water_Law");
    expect(screen.getByRole("heading", { name: "Graph-ready links" })).toBeInTheDocument();
  });

  it("renders source-only known users without claiming the user is unknown", () => {
    render(<FruitUserCard knownUsers={["Jewelry Bonney"]} />);

    expect(screen.getByRole("heading", { name: "Jewelry Bonney" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "No known current user" })).not.toBeInTheDocument();
    expect(screen.getByText("Source-only user record")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Jewelry Bonney portrait from One Piece Wiki" }))
      .toHaveAttribute("src", expect.stringContaining("Jewelry_Bonney_Anime_Post_Timeskip_Infobox.png"));
  });

  it("renders a clear missing-user card when no source user exists", () => {
    render(<FruitUserCard />);

    expect(screen.getByRole("heading", { name: "No known current user" })).toBeInTheDocument();
    expect(screen.getByText("The cache has no joined character for this fruit yet."))
      .toBeInTheDocument();
  });

  it("renders similar fruits in cached order with reasons", () => {
    const fruits = getFruits();
    const fruit = findFruitBySlug(fruits, "ope-ope-no-mi");

    expect(fruit).toBeDefined();
    render(<SimilarFruits recommendations={getSimilarFruitRecommendations(fruit!, fruits)} />);

    const cards = screen.getAllByRole("article");
    expect(within(cards[0]).getByRole("heading", { name: "Age-Age Fruit" })).toBeInTheDocument();
    expect(within(cards[1]).getByRole("heading", { name: "Berry-Berry Fruit" })).toBeInTheDocument();
    expect(screen.getAllByText(/Shared|Same|Related/).length).toBeGreaterThan(0);
  });
});
