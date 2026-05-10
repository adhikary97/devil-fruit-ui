"use client";

import type { FruitSortKey } from "@/lib/explorer";

const sortOptions: Array<{ value: FruitSortKey; label: string }> = [
  { value: "alphabetical", label: "Alphabetical" },
  { value: "fruit_type", label: "Fruit type" },
  { value: "user_bounty", label: "User bounty" },
  { value: "user_crew", label: "User crew" },
  { value: "user_status", label: "User status" },
];

export function FruitSearchBar({
  query,
  sort,
  resultCount,
  totalCount,
  onQueryChange,
  onSortChange,
}: {
  query: string;
  sort: FruitSortKey;
  resultCount: number;
  totalCount: number;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: FruitSortKey) => void;
}) {
  return (
    <div
      aria-describedby="fruit-result-count"
      className="tech-panel grid gap-4 p-4 lg:grid-cols-[1fr_14rem]"
    >
      <label className="grid gap-1 text-sm font-semibold text-neutral-200">
        Search catalog
        <input
          className="tech-input h-11 px-3 text-base font-normal outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20"
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Fruit, user, crew, type, description, tag..."
          type="search"
          value={query}
        />
      </label>

      <label className="grid gap-1 text-sm font-semibold text-neutral-200">
        Sort
        <select
          className="tech-input h-11 px-3 text-base font-normal outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20"
          onChange={(event) => onSortChange(event.target.value as FruitSortKey)}
          value={sort}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <p className="border-t border-white/10 pt-3 text-sm text-muted lg:col-span-2" id="fruit-result-count" role="status">
        Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong> fruits.
      </p>
    </div>
  );
}
