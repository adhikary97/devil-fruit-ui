import { fruitTypeOrder } from "@/lib/explorer";
import type { FruitType } from "@/lib/types";
import { FruitTypeBadge } from "./FruitTypeBadge";

export type TypeDistributionItem = {
  type: FruitType;
  count: number;
};

export function TypeDistributionChart({
  items,
  total,
}: {
  items: TypeDistributionItem[];
  total: number;
}) {
  const countByType = new Map(items.map((item) => [item.type, item.count]));
  const visibleItems = fruitTypeOrder
    .map((type) => ({ type, count: countByType.get(type) ?? 0 }))
    .filter((item) => item.count > 0);

  return (
    <div className="grid gap-3">
      {visibleItems.map((item) => {
        const width = total > 0 ? `${Math.max((item.count / total) * 100, 6)}%` : "0%";

        return (
          <div className="grid gap-2 md:grid-cols-[9rem_1fr_2rem] md:items-center" key={item.type}>
            <FruitTypeBadge type={item.type} />
            <div
              aria-label={`${item.type}: ${item.count} fruits`}
              className="h-3 overflow-hidden rounded-full bg-white/10"
              role="img"
            >
              <div className="h-full rounded-full bg-sea" style={{ width }} />
            </div>
            <span className="text-sm font-semibold text-muted">{item.count}</span>
          </div>
        );
      })}
    </div>
  );
}
