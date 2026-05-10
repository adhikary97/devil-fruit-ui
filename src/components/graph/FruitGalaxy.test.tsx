import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getCharacters, getCrews, getFruits } from "@/lib/data/fixtures";
import { FruitGalaxy } from "./FruitGalaxy";

const routerMock = vi.hoisted(() => ({
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/graph",
  useRouter: () => routerMock,
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@xyflow/react", () => ({
  Background: () => <div data-testid="mock-background" />,
  Controls: () => <div data-testid="mock-controls" />,
  MiniMap: () => <div data-testid="mock-minimap" />,
  ReactFlow: ({
    children,
    edges,
    nodes,
    onNodeClick,
  }: {
    children: React.ReactNode;
    edges: Array<{ id: string }>;
    nodes: Array<{ id: string; data: { label: string } }>;
    onNodeClick?: (event: React.MouseEvent<HTMLButtonElement>, node: unknown) => void;
  }) => (
    <div data-edge-count={edges.length} data-testid="mock-flow">
      {nodes.map((node) => (
        <button
          key={node.id}
          onClick={(event) => onNodeClick?.(event, node)}
          type="button"
        >
          {node.data.label}
        </button>
      ))}
      {children}
    </div>
  ),
}));

describe("FruitGalaxy", () => {
  it("renders a focused radial graph, inspector actions, and relationship toggles", () => {
    render(<FruitGalaxy fruits={getFruits()} characters={getCharacters()} crews={getCrews()} />);

    expect(screen.getAllByRole("heading", { name: "Op-Op Fruit" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Jump to fruit Op-Op Fruit" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Op-Op Fruit" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Trafalgar D. Water Law" }).length)
      .toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Heart Pirates" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Time-Time Fruit" }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole("button", { name: "Time-Time Fruit" })[0]);
    const panel = screen.getByTestId("galaxy-side-panel");
    expect(within(panel).getByRole("heading", { name: "Time-Time Fruit" })).toBeInTheDocument();
    expect(within(panel).getByRole("button", { name: "Focus this fruit" })).toBeInTheDocument();
    expect(within(panel).getByRole("link", { name: "Open fruit detail" })).toHaveAttribute(
      "href",
      "/fruits/time-time-fruit",
    );

    fireEvent.click(within(panel).getByRole("button", { name: "Focus this fruit" }));
    expect(routerMock.replace).toHaveBeenCalledWith("/graph?focus=time-time-fruit", { scroll: false });

    fireEvent.click(screen.getByRole("button", { name: "Similar fruits 3" }));
    expect(screen.queryByRole("button", { name: "Age-Age Fruit" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Time-Time Fruit" }).length).toBeGreaterThan(0);
  });

  it("searches focus options and pivots from the command panel", () => {
    render(<FruitGalaxy fruits={getFruits()} characters={getCharacters()} crews={getCrews()} />);

    fireEvent.change(screen.getByLabelText("Search focus"), {
      target: { value: "smoker" },
    });

    const pickerOptions = screen.getByRole("listbox", { name: "Jump to fruit options" });
    fireEvent.click(within(pickerOptions).getByRole("option", { name: /Moku Moku no Mi/ }));
    expect(routerMock.replace).toHaveBeenCalledWith("/graph?focus=moku-moku-no-mi", { scroll: false });
  });
});
