"use client";

import {
  defaultFruitExplorerFilters,
  formatBounty,
  formatTag,
  type FruitExplorerFacets,
  type FruitExplorerFilters,
  type UserPresenceFilter,
} from "@/lib/explorer";
import type { FruitTag, FruitType } from "@/lib/types";

export function FruitFilterPanel({
  facets,
  filters,
  onFiltersChange,
}: {
  facets: FruitExplorerFacets;
  filters: FruitExplorerFilters;
  onFiltersChange: (filters: FruitExplorerFilters) => void;
}) {
  return (
    <aside className="tech-panel p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="tech-eyebrow">Catalog controls</p>
          <h2 className="mt-1 text-lg font-black text-ink">Filters</h2>
        </div>
        <button
          className="tech-button px-3 py-1.5 text-sm font-semibold"
          onClick={() => onFiltersChange({ ...defaultFruitExplorerFilters, query: filters.query })}
          type="button"
        >
          Reset
        </button>
      </div>

      <div className="mt-4 grid gap-5">
        <fieldset>
          <legend className="text-sm font-semibold text-neutral-200">Fruit type</legend>
          <div className="mt-2 grid gap-2">
            {facets.types.map((item) => (
              <label className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-white/[0.035] px-2 py-1.5 text-sm" key={item.type}>
                <span className="flex items-center gap-2 text-neutral-300">
                  <input
                    checked={filters.types.includes(item.type)}
                    className="size-4 accent-sea"
                    disabled={item.count === 0}
                    onChange={() => {
                      onFiltersChange({
                        ...filters,
                        types: toggleValue(filters.types, item.type),
                      });
                    }}
                    type="checkbox"
                  />
                  {item.type}
                </span>
                <span className="text-muted">{item.count}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="grid gap-1 text-sm font-semibold text-neutral-200">
          User mapping
          <select
            className="tech-input h-10 px-3 font-normal"
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                userPresence: event.target.value as UserPresenceFilter,
              })
            }
            value={filters.userPresence}
          >
            <option value="all">All fruits</option>
            <option value="known">Has known user</option>
            <option value="unknown">No known user</option>
          </select>
        </label>

        {facets.crews.length > 0 ? (
          <fieldset>
            <legend className="text-sm font-semibold text-neutral-200">Crew affiliation</legend>
            <div className="mt-2 grid gap-2">
              {facets.crews.map((crew) => (
                <label className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-white/[0.035] px-2 py-1.5 text-sm" key={crew.slug}>
                  <span className="flex items-center gap-2 text-neutral-300">
                    <input
                      checked={filters.crewSlugs.includes(crew.slug)}
                      className="size-4 accent-sea"
                      onChange={() =>
                        onFiltersChange({
                          ...filters,
                          crewSlugs: toggleValue(filters.crewSlugs, crew.slug),
                        })
                      }
                      type="checkbox"
                    />
                    {crew.name}
                  </span>
                  <span className="text-muted">{crew.count}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        {facets.bountyBounds ? (
          <div className="grid gap-2">
            <p className="text-sm font-semibold text-neutral-200">Bounty range</p>
            <div className="grid max-w-[12rem] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
              <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-muted">
                Min
                <input
                  className="tech-input h-8 w-full min-w-0 px-2 text-xs font-normal normal-case tracking-normal"
                  min={0}
                  onChange={(event) =>
                    onFiltersChange({
                      ...filters,
                      bountyMin: parseNumberInput(event.target.value),
                    })
                  }
                  placeholder="0"
                  type="number"
                  value={filters.bountyMin ?? ""}
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-muted">
                Max
                <input
                  className="tech-input h-8 w-full min-w-0 px-2 text-xs font-normal normal-case tracking-normal"
                  min={0}
                  onChange={(event) =>
                    onFiltersChange({
                      ...filters,
                      bountyMax: parseNumberInput(event.target.value),
                    })
                  }
                  placeholder={String(facets.bountyBounds.max)}
                  type="number"
                  value={filters.bountyMax ?? ""}
                />
              </label>
            </div>
            <p className="text-xs text-muted">
              Known range: {formatBounty(facets.bountyBounds.min)} to{" "}
              {formatBounty(facets.bountyBounds.max)}
            </p>
          </div>
        ) : null}

        {facets.statuses.length > 0 ? (
          <label className="grid gap-1 text-sm font-semibold text-neutral-200">
            Character status
            <select
              className="tech-input h-10 px-3 font-normal"
              onChange={(event) => onFiltersChange({ ...filters, status: event.target.value })}
              value={filters.status}
            >
              <option value="all">All statuses</option>
              {facets.statuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label} ({status.count})
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {facets.tags.length > 0 ? (
          <fieldset>
            <legend className="text-sm font-semibold text-neutral-200">Tags</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {facets.tags.map((item) => (
                <label
                  className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.05] px-2 py-1.5 text-sm text-neutral-300 transition hover:border-sea/40 hover:bg-sea/10"
                  key={item.tag}
                >
                  <input
                    checked={filters.tags.includes(item.tag)}
                    className="size-4 accent-sea"
                    onChange={() =>
                      onFiltersChange({
                        ...filters,
                        tags: toggleValue(filters.tags, item.tag),
                      })
                    }
                    type="checkbox"
                  />
                  {formatTag(item.tag)}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
      </div>
    </aside>
  );
}

function toggleValue<T extends FruitType | FruitTag | string>(values: T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((existing) => existing !== value)
    : [...values, value];
}

function parseNumberInput(value: string): number | null {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
