import type { Fruit } from "@/lib/types";
import { FruitCard } from "./FruitCard";

export function FruitGrid({ fruits }: { fruits: Fruit[] }) {
  if (fruits.length === 0) {
    return (
      <div
        aria-live="polite"
        className="tech-panel border-dashed p-8 text-center"
        role="status"
      >
        <h2 className="text-lg font-semibold text-ink">No fruits match those controls</h2>
        <p className="mt-2 text-sm text-muted">
          Clear a filter or broaden the search text to return to the cache catalog.
        </p>
      </div>
    );
  }

  return (
    <div
      aria-label="Fruit search results"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      data-testid="fruit-grid"
    >
      {fruits.map((fruit) => (
        <FruitCard fruit={fruit} key={fruit.id} />
      ))}
    </div>
  );
}
