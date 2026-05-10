import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getFixtureFruits } from "@/lib/data/fixtures";
import { FruitComparison } from "./FruitComparison";

describe("FruitComparison", () => {
  it("renders the minimum-selection state before two fruits are selected", () => {
    render(<FruitComparison fruits={getFixtureFruits()} initialFruitIds={[1]} />);

    expect(screen.getByText("1/4 selected")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Select at least two fruits to show the full comparison matrix and radar chart.",
    );
    expect(screen.queryByRole("heading", { name: "Fruit-by-fruit breakdown" }))
      .not.toBeInTheDocument();
  });

  it("preselects query fruits and renders the matrix and radar chart", () => {
    render(<FruitComparison fruits={getFixtureFruits()} initialFruitIds={[1, 2]} />);

    expect(screen.getByText("2/4 selected")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Curated subjective radar chart" }))
      .toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Fruit-by-fruit breakdown" }))
      .toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: "Primary power" })).toBeInTheDocument();
    expect(screen.getAllByText(/curated subjective score/i)).toHaveLength(2);
  });

  it("adds a third fruit and removes a selected fruit", () => {
    render(<FruitComparison fruits={getFixtureFruits()} initialFruitIds={[1, 2]} />);

    fireEvent.change(screen.getByLabelText("Add fruit"), {
      target: { value: "3" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add to compare" }));

    expect(screen.getByText("3/4 selected")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Hito Hito no Mi, Model: Nika" }))
      .toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove Ope Ope no Mi" }));

    expect(screen.getByText("2/4 selected")).toBeInTheDocument();
    const matrix = screen.getByRole("table");
    expect(within(matrix).queryByRole("columnheader", { name: "Ope Ope no Mi" }))
      .not.toBeInTheDocument();
    expect(within(matrix).getByRole("columnheader", { name: "Moku Moku no Mi" }))
      .toBeInTheDocument();
  });

  it("disables adding at the maximum of four selected fruits", () => {
    render(<FruitComparison fruits={getFixtureFruits()} initialFruitIds={[1, 2, 3, 4]} />);

    expect(screen.getByText("4/4 selected")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to compare" })).toBeDisabled();
    expect(screen.getByLabelText("Add fruit")).toBeDisabled();
  });
});
