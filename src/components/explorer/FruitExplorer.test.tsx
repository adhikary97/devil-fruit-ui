import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getFixtureFruits } from "@/lib/data/fixtures";
import { getFruits } from "@/lib/data/fixtures";
import { FruitCard } from "./FruitCard";
import { FruitExplorer } from "./FruitExplorer";

describe("FruitExplorer components", () => {
  it("renders a fruit card with type, user, crew, bounty, and tags", () => {
    const [fruit] = getFixtureFruits();

    render(<FruitCard fruit={fruit} />);

    expect(screen.getByRole("img", { name: "Ope Ope no Mi fruit image" })).toHaveAttribute(
      "src",
      "https://images.api-onepiece.com/fruits/ope_ope_no_mi.png",
    );
    expect(screen.getByRole("heading", { name: "Ope Ope no Mi" })).toBeInTheDocument();
    expect(screen.getByText("Paramecia")).toBeInTheDocument();
    expect(screen.getByText("Trafalgar D. Water Law")).toBeInTheDocument();
    expect(screen.getByText("Heart Pirates")).toBeInTheDocument();
    expect(screen.getByText("3,000,000,000")).toBeInTheDocument();
    expect(screen.getByText("Medical")).toBeInTheDocument();
  });

  it("uses technical fruit art when the primary image is missing", () => {
    const [fruit] = getFixtureFruits();

    render(<FruitCard fruit={{ ...fruit, imageUrl: undefined }} />);

    expect(screen.getByRole("img", { name: "Ope Ope no Mi fruit image" })).toHaveAttribute(
      "src",
      "https://images.api-onepiece.com/fruits/ope_ope_no_mi_technical.png",
    );
  });

  it("renders a stable fallback when a fruit has no image source", () => {
    const fruitWithoutImage = getFixtureFruits().find((fruit) => fruit.slug === "toki-toki-no-mi");

    expect(fruitWithoutImage).toBeDefined();
    render(<FruitCard fruit={fruitWithoutImage!} />);

    expect(
      screen.getByRole("img", { name: "No fruit image available for Toki Toki no Mi" }),
    ).toHaveTextContent("Image unavailable");
    expect(screen.queryByRole("img", { name: "Toki Toki no Mi fruit image" }))
      .not.toBeInTheDocument();
  });

  it("renders reveal fruit cards normally with direct detail links", () => {
    const nika = getFruits().find((fruit) => fruit.slug === "hito-hito-no-mi-model-nika")!;

    const { container } = render(<FruitCard fruit={nika} />);

    expect(container.innerHTML).toContain("hito-hito-no-mi-model-nika");
    expect(container.querySelector("[data-fruit-card]")).toHaveAttribute(
      "data-fruit-card",
      "hito-hito-no-mi-model-nika",
    );
    expect(screen.getByRole("link", { name: "Hito Hito no Mi, Model: Nika" }))
      .toHaveAttribute("href", "/fruits/hito-hito-no-mi-model-nika");
  });

  it("smoke-tests /fruits style search and type filtering in the browser DOM", () => {
    render(<FruitExplorer fruits={getFixtureFruits()} />);

    fireEvent.change(screen.getByLabelText(/Search catalog/i), {
      target: { value: "Smoker" },
    });

    expect(screen.getByRole("status")).toHaveTextContent("Showing 1 of 5 fruits.");
    expect(screen.getByRole("heading", { name: "Moku Moku no Mi" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Ope Ope no Mi" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Search catalog/i), {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /Logia/i }));

    expect(screen.getByRole("status")).toHaveTextContent("Showing 1 of 5 fruits.");
    expect(screen.getByRole("heading", { name: "Moku Moku no Mi" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Toki Toki no Mi" })).not.toBeInTheDocument();
  });

  it("renders an accessible empty state when filters hide every fruit", () => {
    render(<FruitExplorer fruits={getFixtureFruits()} />);

    fireEvent.change(screen.getByLabelText(/Search catalog/i), {
      target: { value: "zzzz-no-match" },
    });

    const statuses = screen.getAllByRole("status");
    expect(statuses[0]).toHaveTextContent("Showing 0 of 5 fruits.");
    expect(statuses[1]).toHaveTextContent(
      "No fruits match those controls",
    );
  });

  it("sorts visible cards by user bounty without reloading the page", () => {
    render(<FruitExplorer fruits={getFixtureFruits()} />);

    fireEvent.change(screen.getByLabelText("Sort"), {
      target: { value: "user_bounty" },
    });

    const grid = screen.getByTestId("fruit-grid");
    const cards = within(grid).getAllByRole("article");

    expect(within(cards[0]).getByRole("heading", { name: "Hito Hito no Mi, Model: Nika" }))
      .toBeInTheDocument();
  });
});
