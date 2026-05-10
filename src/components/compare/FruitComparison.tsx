"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  addFruitToSelection,
  buildComparisonFruits,
  buildComparisonMatrix,
  buildComparisonSummary,
  formatScore,
  MAX_COMPARE_FRUITS,
  MIN_COMPARE_FRUITS,
  radarDimensions,
  removeFruitFromSelection,
} from "@/lib/fruit-compare";
import { formatTag } from "@/lib/explorer";
import { fruitDetailHref } from "@/lib/spoilers";
import type { Fruit } from "@/lib/types";

type FruitComparisonProps = {
  fruits: Fruit[];
  initialFruitIds: number[];
};

export function FruitComparison({ fruits, initialFruitIds }: FruitComparisonProps) {
  const [selectedIds, setSelectedIds] = useState(initialFruitIds.slice(0, MAX_COMPARE_FRUITS));
  const [pendingFruitId, setPendingFruitId] = useState("");
  const fruitById = useMemo(
    () => new Map(fruits.map((fruit) => [fruit.id, fruit])),
    [fruits],
  );
  const selectedFruits = selectedIds
    .map((id) => fruitById.get(id))
    .filter((fruit): fruit is Fruit => Boolean(fruit));
  const comparisonFruits = buildComparisonFruits(selectedFruits);
  const matrixRows = buildComparisonMatrix(comparisonFruits);
  const summary = buildComparisonSummary(selectedFruits);
  const canShowComparison = selectedFruits.length >= MIN_COMPARE_FRUITS;
  const availableFruits = fruits.filter((fruit) => !selectedIds.includes(fruit.id));
  const selectedLabel = `${selectedFruits.length}/${MAX_COMPARE_FRUITS} selected`;

  function updateSelection(nextIds: number[]) {
    setSelectedIds(nextIds);
    setPendingFruitId("");
    if (typeof window !== "undefined") {
      const query = nextIds.length > 0 ? `?fruits=${nextIds.join(",")}` : "";
      window.history.replaceState(null, "", `/compare${query}`);
    }
  }

  function addPendingFruit() {
    const fruitId = Number(pendingFruitId);
    if (!Number.isSafeInteger(fruitId)) {
      return;
    }

    updateSelection(addFruitToSelection(selectedIds, fruitId));
  }

  return (
    <div className="grid gap-6 surface-rise">
      <section className="tech-panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="tech-eyebrow">
              Comparison Mode
            </p>
            <h2 className="mt-2 text-3xl font-black text-ink">Compare Devil Fruits</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-300">
              Select two to four fruits. Scores are displayed as curated subjective
              enrichment derived from local classifications, roles, tags, spoiler metadata,
              and known user context.
            </p>
          </div>
          <span
            aria-live="polite"
            className="rounded-md border border-sea/30 bg-sea/10 px-3 py-2 text-sm font-semibold text-neutral-100"
            id="compare-selection-count"
          >
            {selectedLabel}
          </span>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
          <label className="grid gap-2 text-sm font-semibold text-neutral-200">
            Add fruit
            <select
              aria-describedby="compare-selection-count"
              className="tech-input px-3 py-2 text-sm"
              disabled={selectedFruits.length >= MAX_COMPARE_FRUITS}
              onChange={(event) => setPendingFruitId(event.target.value)}
              value={pendingFruitId}
            >
              <option value="">Choose a fruit</option>
              {availableFruits.map((fruit) => (
                <option key={fruit.id} value={fruit.id}>
                  {fruit.name} ({fruit.normalizedType})
                </option>
              ))}
            </select>
          </label>
          <button
            className="tech-button self-end px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!pendingFruitId || selectedFruits.length >= MAX_COMPARE_FRUITS}
            onClick={addPendingFruit}
            type="button"
          >
            Add to compare
          </button>
        </div>

        {selectedFruits.length > 0 ? (
          <div
            aria-label="Selected fruits"
            className="mt-5 flex flex-wrap gap-2"
          >
            {selectedFruits.map((fruit) => (
              <span
                className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.08] px-3 py-2 text-sm font-semibold text-neutral-100"
                key={fruit.id}
              >
                {fruit.name}
                <button
                  aria-label={`Remove ${fruit.name}`}
                  className="rounded border border-white/10 bg-black/30 px-2 py-0.5 text-xs text-neutral-200"
                  onClick={() => updateSelection(removeFruitFromSelection(selectedIds, fruit.id))}
                  type="button"
                >
                  Remove
                </button>
              </span>
            ))}
          </div>
        ) : null}

        {!canShowComparison ? (
          <p className="mt-5 rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-medium text-neutral-300" role="status">
            Select at least two fruits to show the full comparison matrix and radar chart.
          </p>
        ) : null}
      </section>

      {canShowComparison ? (
        <>
          <section className="grid gap-5 lg:grid-cols-[26rem_1fr]">
            <RadarChart comparisons={comparisonFruits} />
            <ComparisonSummary summary={summary} />
          </section>

          <ComparisonMatrix rows={matrixRows} comparisons={comparisonFruits} />
        </>
      ) : (
        <FruitStarterGrid fruits={fruits.slice(0, 4)} />
      )}
    </div>
  );
}

function RadarChart({ comparisons }: { comparisons: ReturnType<typeof buildComparisonFruits> }) {
  const center = 140;
  const radius = 104;
  const colors = ["#0f766e", "#b45309", "#4338ca", "#be123c"];
  const axisPoints = radarDimensions.map((_, index) =>
    pointFor(index, radarDimensions.length, radius, center),
  );

  return (
    <section aria-labelledby="radar-chart" className="tech-panel p-5">
      <p className="tech-eyebrow">
        Curated Subjective Radar
      </p>
      <h2 id="radar-chart" className="mt-2 text-2xl font-bold text-ink">
        Score shape
      </h2>
      <svg
        aria-label="Curated subjective radar chart"
        className="mx-auto mt-4 h-auto w-full max-w-[22rem] drop-shadow-[0_0_22px_rgba(95,199,255,0.12)]"
        role="img"
        viewBox="0 0 280 280"
      >
        {[1, 2, 3, 4, 5].map((step) => {
          const ringPoints = radarDimensions
            .map((_, index) => pointFor(index, radarDimensions.length, (radius * step) / 5, center))
            .map((point) => `${point.x},${point.y}`)
            .join(" ");

          return (
            <polygon
              fill="none"
              key={step}
              points={ringPoints}
              stroke="rgba(247,241,232,0.18)"
              strokeWidth="1"
            />
          );
        })}
        {axisPoints.map((point, index) => (
          <line
            key={radarDimensions[index].key}
            stroke="rgba(247,241,232,0.18)"
            strokeWidth="1"
            x1={center}
            x2={point.x}
            y1={center}
            y2={point.y}
          />
        ))}
        {comparisons.map((comparison, comparisonIndex) => {
          const points = radarDimensions
            .map(({ key }, index) =>
              pointFor(index, radarDimensions.length, (radius * comparison.scoreProfile[key]) / 5, center),
            )
            .map((point) => `${point.x},${point.y}`)
            .join(" ");

          return (
            <polygon
              fill={colors[comparisonIndex]}
              fillOpacity="0.13"
              key={comparison.fruit.id}
              points={points}
              stroke={colors[comparisonIndex]}
              strokeWidth="2.5"
            />
          );
        })}
      </svg>

      <ul className="mt-4 grid gap-2 border-t border-white/10 pt-4 text-sm">
        {comparisons.map((comparison, index) => (
          <li className="flex items-center gap-2" key={comparison.fruit.id}>
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-sm"
              style={{ backgroundColor: colors[index] }}
            />
            <span className="font-semibold text-ink">{comparison.fruit.name}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid gap-2 text-xs text-muted">
        {radarDimensions.map(({ key, label }) => (
          <p key={key}>
            <span className="font-semibold text-neutral-200">{label}:</span>{" "}
            {comparisons.map((comparison) => `${comparison.fruit.name} ${formatScore(comparison.scoreProfile[key])}`).join("; ")}
          </p>
        ))}
      </div>
    </section>
  );
}

function ComparisonSummary({
  summary,
}: {
  summary: ReturnType<typeof buildComparisonSummary>;
}) {
  return (
    <section aria-labelledby="overlap-summary" className="tech-panel p-5">
      <p className="tech-eyebrow">
        Ability Overlap
      </p>
      <h2 id="overlap-summary" className="mt-2 text-2xl font-bold text-ink">
        Shared patterns and type differences
      </h2>
      <p className="mt-3 rounded-md border border-sea/20 bg-sea/10 px-3 py-2 text-sm font-semibold text-neutral-200">
        {summary.typeSummary}
      </p>
      <SummaryList title="Shared ability classes" values={summary.sharedAbilityClasses} />
      <SummaryList title="Shared combat roles" values={summary.sharedCombatRoles} />
      <SummaryList title="Shared tags" values={summary.sharedTags} />
    </section>
  );
}

function SummaryList({ title, values }: { title: string; values: string[] }) {
  return (
    <div className="mt-4">
      <h3 className="font-semibold text-ink">{title}</h3>
      {values.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {values.map((value) => (
            <span
              className="rounded-md border border-white/10 bg-white/[0.08] px-2 py-1 text-xs font-semibold text-neutral-200"
              key={value}
            >
              {value}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted">No direct overlap across all selected fruits.</p>
      )}
    </div>
  );
}

function ComparisonMatrix({
  rows,
  comparisons,
}: {
  rows: ReturnType<typeof buildComparisonMatrix>;
  comparisons: ReturnType<typeof buildComparisonFruits>;
}) {
  return (
    <section aria-labelledby="comparison-matrix" className="tech-panel p-5">
      <p className="tech-eyebrow">
        Comparison Matrix
      </p>
      <h2 id="comparison-matrix" className="mt-2 text-2xl font-bold text-ink">
        Fruit-by-fruit breakdown
      </h2>
      <div className="mt-4 overflow-x-auto rounded-md border border-white/10">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.04]">
              <th className="min-w-40 px-4 py-3 font-semibold text-muted" scope="col">
                Field
              </th>
              {comparisons.map(({ fruit }) => (
                <th className="min-w-56 px-4 py-3 font-bold text-ink" key={fruit.id} scope="col">
                  <FruitNameLink fruit={fruit} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr className="border-b border-white/10 align-top" key={row.label}>
                <th className="px-4 py-3 font-semibold text-muted" scope="row">
                  {row.label}
                </th>
                {row.values.map((value, index) => (
                  <td className="px-4 py-3 leading-6 text-neutral-200" key={`${row.label}-${comparisons[index].fruit.id}`}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="align-top">
              <th className="px-4 py-3 font-semibold text-muted" scope="row">
                Score source
              </th>
              {comparisons.map(({ fruit }) => (
                <td className="px-4 py-3 text-neutral-200" key={fruit.id}>
                  Curated subjective score from local enrichment, roles, tags, and user context.
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FruitStarterGrid({ fruits }: { fruits: Fruit[] }) {
  return (
    <section aria-labelledby="starter-fruits" className="tech-panel p-5">
      <h2 id="starter-fruits" className="text-xl font-bold text-ink">
        Quick starts
      </h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {fruits.map((fruit) => (
          <StarterFruit fruit={fruit} key={fruit.id} />
        ))}
      </div>
    </section>
  );
}

function FruitNameLink({ fruit }: { fruit: Fruit }) {
  const href = fruitDetailHref(fruit);

  if (!href) {
    return <span>{fruit.name}</span>;
  }

  return (
    <Link className="underline" href={href}>
      {fruit.name}
    </Link>
  );
}

function StarterFruit({ fruit }: { fruit: Fruit }) {
  const href = fruitDetailHref(fruit);
  const content = (
    <>
      Start with {fruit.name}
      <span className="mt-1 block text-xs font-medium text-muted">
        {fruit.normalizedType} / {fruit.abilityClasses.map(formatTag).slice(0, 2).join(", ") || "Unclassified"}
      </span>
    </>
  );

  if (!href) {
    return (
      <span className="rounded-md border border-white/10 bg-white/[0.06] p-3 text-sm font-semibold text-muted">
        {content}
      </span>
    );
  }

  return (
    <Link
      className="tech-button p-3 text-sm font-semibold underline decoration-white/25 underline-offset-4"
      href={`/compare?fruits=${fruit.id}`}
    >
      {content}
    </Link>
  );
}

function pointFor(index: number, count: number, radius: number, center: number) {
  const angle = (Math.PI * 2 * index) / count - Math.PI / 2;

  return {
    x: center + radius * Math.cos(angle),
    y: center + radius * Math.sin(angle),
  };
}
