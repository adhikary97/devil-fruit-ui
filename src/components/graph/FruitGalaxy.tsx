"use client";

import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node as FlowNode,
  type NodeMouseHandler,
} from "@xyflow/react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildFruitGalaxyGraph,
  defaultFruitGalaxyFilters,
  defaultGraphFocusSlug,
  filterFruitGalaxyGraph,
  galaxyRelationshipOptions,
  resolveFocusFruit,
  type FruitGalaxyFilters,
  type FruitGalaxyGraph,
  type GalaxyEdgeRelation,
  type GalaxyNode,
  type GalaxyNodeGroup,
  type GalaxyRelationToggle,
} from "@/lib/fruit-graph";
import {
  isSpoilerSafePlaceholderSlug,
} from "@/lib/spoilers";
import type { CachedCharacter, CrewSummary, Fruit } from "@/lib/types";

type FlowNodeData = {
  label: string;
  galaxyNode: GalaxyNode;
};

const nodeColors: Record<GalaxyNodeGroup, { background: string; border: string; text: string }> = {
  fruit: { background: "#06141b", border: "#5fc7ff", text: "#f7f1e8" },
  user: { background: "#121122", border: "#ca8dff", text: "#f7f1e8" },
  crew: { background: "#1a1308", border: "#ffbd5a", text: "#f7f1e8" },
  type: { background: "#071a13", border: "#4fd489", text: "#f7f1e8" },
  ability: { background: "#171923", border: "#8ea4ff", text: "#f7f1e8" },
};

const edgeColors: Record<GalaxyEdgeRelation, string> = {
  focus: "#f7f1e8",
  used_by: "#ca8dff",
  crew: "#ffbd5a",
  typed_as: "#4fd489",
  classified_as: "#8ea4ff",
  similar_to: "#5fc7ff",
};

export function FruitGalaxy({
  fruits,
  characters,
  crews,
  graph: initialGraph,
  initialFocusSlug,
}: {
  fruits?: Fruit[];
  characters?: CachedCharacter[];
  crews?: CrewSummary[];
  graph?: FruitGalaxyGraph;
  initialFocusSlug?: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryFocus = searchParams.get("focus");
  const [focusSlug, setFocusSlug] = useState(queryFocus ?? initialFocusSlug ?? initialGraph?.focus.slug ?? defaultGraphFocusSlug);
  const [focusQuery, setFocusQuery] = useState("");
  const [isFocusMenuOpen, setIsFocusMenuOpen] = useState(false);
  const [filters, setFilters] = useState<FruitGalaxyFilters>(defaultFruitGalaxyFilters);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const focusMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nextFocus = queryFocus ?? initialFocusSlug;
    if (nextFocus) {
      setFocusSlug(nextFocus);
    }
  }, [initialFocusSlug, queryFocus]);

  const visibleSources = useMemo(() => {
    if (!fruits || !characters || !crews) {
      return null;
    }

    return {
      fruits,
      characters,
      crews,
    };
  }, [characters, crews, fruits]);

  const graph = useMemo(() => {
    if (visibleSources) {
      const resolvedFocusId = fruits ? resolveFocusFruit(fruits, focusSlug).id : focusSlug;
      return buildFruitGalaxyGraph({
        fruits: visibleSources.fruits,
        characters: visibleSources.characters,
        crews: visibleSources.crews,
        focusSlug: String(resolvedFocusId),
      });
    }

    return initialGraph;
  }, [focusSlug, fruits, initialGraph, visibleSources]);

  if (!graph) {
    throw new Error("FruitGalaxy requires either graph data or source data");
  }

  const filteredGraph = useMemo(() => filterFruitGalaxyGraph(graph, filters), [filters, graph]);
  const selectedNode = filteredGraph.nodes.find((node) => node.id === selectedNodeId);
  const activeNode = selectedNode ?? filteredGraph.nodes.find((node) => node.detail.relationToFocus === "focus");
  const focusNodeId = filteredGraph.nodes.find((node) => node.detail.relationToFocus === "focus")?.id;
  const focusOptions = useMemo(
    () => {
      const sourceFruits = visibleSources?.fruits ?? [];
      const includeUsers = !sourceFruits.some((fruit) => isSpoilerSafePlaceholderSlug(fruit.slug));
      return buildFocusOptions(sourceFruits, includeUsers);
    },
    [visibleSources?.fruits],
  );
  const visibleFocusOptions = useMemo(
    () => prioritizeFocusOptions(focusOptions, focusQuery, graph.focus.slug).slice(0, 12),
    [focusOptions, focusQuery, graph.focus.slug],
  );
  const flowNodes = useMemo<FlowNode<FlowNodeData>[]>(
    () => filteredGraph.nodes.map((node) => toFlowNode(node, activeNode?.id, focusNodeId)),
    [activeNode?.id, filteredGraph.nodes, focusNodeId],
  );
  const flowEdges = useMemo<Edge[]>(
    () =>
      filteredGraph.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        animated: edge.source === activeNode?.id || edge.target === activeNode?.id,
        style: {
          stroke: edgeColors[edge.relation],
          strokeOpacity: activeNode && edge.source !== activeNode.id && edge.target !== activeNode.id ? 0.3 : 0.85,
          strokeWidth: edge.source === activeNode?.id || edge.target === activeNode?.id ? 3 : 1.8,
        },
      })),
    [activeNode, filteredGraph.edges],
  );

  useEffect(() => {
    const focusNode = filteredGraph.nodes.find((node) => node.detail.relationToFocus === "focus");
    setSelectedNodeId(focusNode?.id ?? null);
  }, [graph.focus.slug, filteredGraph.nodes]);

  useEffect(() => {
    if (selectedNodeId && !filteredGraph.nodes.some((node) => node.id === selectedNodeId)) {
      const focusNode = filteredGraph.nodes.find((node) => node.detail.relationToFocus === "focus");
      setSelectedNodeId(focusNode?.id ?? null);
    }
  }, [filteredGraph.nodes, selectedNodeId]);

  useEffect(() => {
    if (!isFocusMenuOpen) {
      return;
    }

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (focusMenuRef.current && !focusMenuRef.current.contains(event.target as Node)) {
        setIsFocusMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [isFocusMenuOpen]);

  const focusFruit = visibleSources ? resolveFocusFruit(visibleSources.fruits, graph.focus.slug) : null;

  const setFocusFruit = (slug: string) => {
    setFocusSlug(slug);
    setFocusQuery("");
    setIsFocusMenuOpen(false);

    const params = new URLSearchParams(searchParams.toString());
    params.set("focus", slug);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const onNodeClick: NodeMouseHandler<FlowNode<FlowNodeData>> = (_event, node) => {
    setSelectedNodeId(node.id);
  };

  return (
    <div className="grid gap-5 surface-rise">
      <section aria-labelledby="focus-command-heading" className="tech-panel p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="tech-eyebrow">Focus command</p>
            <h2 className="mt-1 text-2xl font-black text-ink" id="focus-command-heading">
              {graph.focus.label}
            </h2>
            <p className="mt-2 hidden max-w-3xl text-sm leading-6 text-muted sm:block">
              Focused neighborhood showing users, crew, type, ability classes, and similar fruits for the selected node.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-[minmax(14rem,1fr)_minmax(14rem,1fr)] lg:w-[34rem]">
            <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Search focus
              <input
                className="tech-input h-10 px-3 text-sm font-normal outline-none focus:border-sea focus:ring-2 focus:ring-sea/20"
                onChange={(event) => {
                  setFocusQuery(event.target.value);
                  setIsFocusMenuOpen(true);
                }}
                onFocus={() => setIsFocusMenuOpen(true)}
                placeholder="Search fruit or user..."
                type="search"
                value={focusQuery}
              />
            </label>
            <div className="relative grid min-w-0 gap-1 text-xs font-semibold uppercase tracking-wide text-muted" ref={focusMenuRef}>
              <span id="fruit-focus-picker-label">Jump to fruit</span>
              <button
                aria-controls="fruit-focus-picker-options"
                aria-expanded={isFocusMenuOpen}
                aria-haspopup="listbox"
                aria-labelledby="fruit-focus-picker-label fruit-focus-picker-current"
                className="tech-input flex h-10 w-full min-w-0 items-center justify-between gap-2 px-3 text-left text-sm font-semibold normal-case tracking-normal text-ink outline-none focus:border-sea focus:ring-2 focus:ring-sea/20"
                onClick={() => setIsFocusMenuOpen((open) => !open)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setIsFocusMenuOpen(false);
                  }
                }}
                type="button"
              >
                <span className="min-w-0 truncate" id="fruit-focus-picker-current">
                  {graph.focus.label}
                </span>
                <span aria-hidden="true" className="shrink-0 text-muted">
                  v
                </span>
              </button>
              {isFocusMenuOpen ? (
                <div
                  aria-label="Jump to fruit options"
                  className="absolute right-0 top-full z-30 mt-2 max-h-72 w-full min-w-0 overflow-y-auto rounded-md border border-white/10 bg-[#090b10] p-1 shadow-2xl shadow-black/50 sm:min-w-[20rem]"
                  id="fruit-focus-picker-options"
                  role="listbox"
                >
                  {visibleFocusOptions.length > 0 ? (
                    visibleFocusOptions.map((option) => (
                      <button
                        aria-selected={option.slug === graph.focus.slug}
                        className={`grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded px-3 py-2 text-left normal-case tracking-normal transition ${
                          option.slug === graph.focus.slug
                            ? "bg-sea/15 text-ink"
                            : "text-neutral-200 hover:bg-white/[0.07] hover:text-ink"
                        }`}
                        key={option.slug}
                        onClick={() => setFocusFruit(option.slug)}
                        role="option"
                        type="button"
                      >
                        <span className="truncate text-sm font-semibold">{option.name}</span>
                        <span className="max-w-[8rem] truncate text-[0.68rem] font-bold uppercase tracking-wide text-muted">
                          {option.meta}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-4 text-sm normal-case tracking-normal text-muted" role="status">
                      No fruits match that search.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {graph.facets.relationships.map(({ relationship, label, count }) => (
            <RelationshipToggle
              checked={filters.relationships.includes(relationship)}
              count={count}
              key={relationship}
              label={label}
              onChange={(checked) =>
                setFilters({
                  relationships: toggleValue(filters.relationships, relationship, checked),
                })
              }
            />
          ))}
          <span className="ml-auto text-xs font-semibold uppercase tracking-wide text-muted">
            {filteredGraph.nodes.length} nodes / {filteredGraph.edges.length} links
          </span>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_22rem]">
        <div
          aria-describedby="fruit-galaxy-keyboard-path"
          className="tech-panel grid min-h-[40rem] grid-rows-[1fr_auto] overflow-hidden"
        >
          <div className="min-h-[33rem] bg-black/20" data-testid="fruit-galaxy-flow">
            {flowNodes.length > 0 ? (
              <ReactFlow
                edges={flowEdges}
                fitView
                fitViewOptions={{ padding: 0.22 }}
                minZoom={0.35}
                nodes={flowNodes}
                nodesDraggable={false}
                onNodeClick={onNodeClick}
                proOptions={{ hideAttribution: true }}
              >
                <Background color="#26394a" gap={24} />
                <MiniMap pannable zoomable />
                <Controls />
              </ReactFlow>
            ) : (
              <div
                className="flex h-full min-h-[31rem] items-center justify-center px-6 text-center"
                role="status"
              >
                <div>
                  <h2 className="text-2xl font-bold text-ink">No graph nodes match those controls</h2>
                  <p className="mt-2 text-sm leading-6 text-neutral-300">
                    Re-enable at least one relationship group to restore the radial map.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-white/10 bg-black/35 p-3">
            <p className="text-sm font-semibold text-neutral-200">
              Showing a focused neighborhood for {graph.focus.label}.
            </p>
            <p className="mt-1 text-xs text-muted" id="fruit-galaxy-keyboard-path">
              Keyboard users can inspect visible graph nodes with the buttons below the canvas.
            </p>
            <div className="mt-2 flex flex-wrap gap-2" aria-label="Inspectable graph nodes">
              {filteredGraph.nodes.map((node) => (
                <button
                  aria-label={`Inspect ${node.label}`}
                  className="tech-button px-2 py-1 text-xs font-semibold"
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  type="button"
                >
                  {node.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <FruitGalaxySidePanel
          focusFruitSlug={focusFruit?.slug ?? graph.focus.slug}
          node={activeNode}
          onFocusFruit={setFocusFruit}
        />
      </section>

      <GraphLegend />
    </div>
  );
}

function RelationshipToggle({
  checked,
  count,
  label,
  onChange,
}: {
  checked: boolean;
  count: number;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      aria-pressed={checked}
      className={`rounded-md border px-3 py-2 text-xs font-bold uppercase tracking-wide transition ${
        checked
          ? "border-sea/70 bg-sea/15 text-ink shadow-[0_0_18px_rgba(95,199,255,0.16)]"
          : "border-white/10 bg-white/[0.04] text-muted"
      }`}
      onClick={() => onChange(!checked)}
      type="button"
    >
      {label} <span className="text-muted">{count}</span>
    </button>
  );
}

function FruitGalaxySidePanel({
  focusFruitSlug,
  node,
  onFocusFruit,
}: {
  focusFruitSlug: string;
  node?: GalaxyNode;
  onFocusFruit: (slug: string) => void;
}) {
  if (!node) {
    return (
      <aside className="tech-panel p-5">
        <p className="tech-eyebrow">Inspect node</p>
        <h2 className="mt-2 text-2xl font-bold text-ink">Select a graph node</h2>
        <p className="mt-3 text-sm leading-6 text-neutral-300">
          Click a radial node or a keyboard inspection button to inspect relationships.
        </p>
      </aside>
    );
  }

  const canFocus = node.detail.canFocus && node.detail.fruitSlug && node.detail.fruitSlug !== focusFruitSlug;
  const canOpenFruit = node.detail.fruitSlug && !isSpoilerSafePlaceholderSlug(node.detail.fruitSlug);

  return (
    <aside className="tech-panel p-5" data-testid="galaxy-side-panel">
      <p className="tech-eyebrow">
        {relationshipLabel(node.detail.relationToFocus)} node
      </p>
      <h2 className="mt-2 text-2xl font-bold text-ink">{node.detail.heading}</h2>
      <p className="mt-2 text-sm leading-6 text-neutral-300">{node.detail.subheading}</p>

      <dl className="mt-4 grid gap-3 text-sm">
        {node.detail.facts.map((fact) => (
          <div className="rounded-md border border-white/10 bg-white/[0.045] p-3" key={fact.label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              {fact.label}
            </dt>
            <dd className="mt-1 font-semibold text-ink">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 flex flex-wrap gap-2">
        {canFocus ? (
          <button
            className="tech-button inline-flex h-10 items-center px-4 text-sm font-semibold"
            onClick={() => onFocusFruit(node.detail.fruitSlug!)}
            type="button"
          >
            Focus this fruit
          </button>
        ) : null}
        {canOpenFruit ? (
          <Link
            className="tech-button inline-flex h-10 items-center px-4 text-sm font-semibold"
            href={`/fruits/${node.detail.fruitSlug}`}
          >
            Open fruit detail
          </Link>
        ) : null}
      </div>
    </aside>
  );
}

function GraphLegend() {
  return (
    <section aria-label="Graph legend" className="tech-panel p-4">
      <div className="flex flex-wrap gap-3">
        {galaxyRelationshipOptions.map(({ relationship, label }) => (
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted" key={relationship}>
            <span
              className="h-2.5 w-6 rounded-full"
              style={{ backgroundColor: legendColor(relationship) }}
            />
            {label}
          </div>
        ))}
      </div>
    </section>
  );
}

function toFlowNode(node: GalaxyNode, activeNodeId?: string, focusNodeId?: string): FlowNode<FlowNodeData> {
  const colors = nodeColors[node.group];
  const size = node.radius * 2;
  const isActive = node.id === activeNodeId;
  const isFocus = node.id === focusNodeId;
  const imageBackground =
    node.group === "fruit" && node.detail.imageUrl
      ? `linear-gradient(rgba(6, 7, 10, 0.22), rgba(6, 7, 10, 0.72)), url("${node.detail.imageUrl}")`
      : undefined;

  return {
    id: node.id,
    position: { x: node.x, y: node.y },
    data: { label: node.label, galaxyNode: node },
    style: {
      alignItems: "center",
      background: imageBackground ? colors.background : colors.background,
      backgroundImage: imageBackground,
      backgroundPosition: "center",
      backgroundSize: "cover",
      border: `${isActive || isFocus ? 3 : 2}px solid ${colors.border}`,
      borderRadius: 999,
      boxShadow: isActive
        ? `0 0 0 4px rgba(247, 241, 232, 0.12), 0 0 28px ${colors.border}66`
        : `0 0 18px ${colors.border}30`,
      color: colors.text,
      display: "flex",
      fontSize: isFocus ? 13 : 11,
      fontWeight: 800,
      height: size,
      justifyContent: "center",
      lineHeight: 1.1,
      opacity: activeNodeId && !isActive && !isFocus ? 0.72 : 1,
      padding: 8,
      textAlign: "center",
      textShadow: "0 1px 6px rgba(0,0,0,0.75)",
      width: size,
    },
  };
}

type FocusOption = {
  meta: string;
  name: string;
  search: string;
  slug: string;
};

function buildFocusOptions(fruits: Fruit[], includeUsers: boolean): FocusOption[] {
  const sortedOptions = fruits
    .map((fruit) => ({
      slug: fruit.slug,
      name: fruit.name,
      meta: fruit.normalizedType,
      search: [
        fruit.name,
        fruit.romanName,
        fruit.localizedName,
        fruit.normalizedType,
        ...(includeUsers ? fruit.users : []),
      ].join(" "),
    }))
    .sort((left, right) => left.name.localeCompare(right.name));

  const nameCounts = new Map<string, number>();
  for (const option of sortedOptions) {
    nameCounts.set(option.name, (nameCounts.get(option.name) ?? 0) + 1);
  }

  const nameIndexes = new Map<string, number>();
  return sortedOptions.map((option) => {
    const count = nameCounts.get(option.name) ?? 0;
    if (count <= 1) {
      return option;
    }

    const index = (nameIndexes.get(option.name) ?? 0) + 1;
    nameIndexes.set(option.name, index);
    return {
      ...option,
      meta: `${option.meta} ${index}`,
    };
  });
}

function filterFocusOptions(
  options: FocusOption[],
  query: string,
) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return options;
  }

  return options.filter((option) => normalizeSearchText(option.search).includes(normalizedQuery));
}

function prioritizeFocusOptions(options: FocusOption[], query: string, currentSlug: string): FocusOption[] {
  const filteredOptions = filterFocusOptions(options, query);
  if (query.trim()) {
    return filteredOptions;
  }

  const currentOption = filteredOptions.find((option) => option.slug === currentSlug);
  if (!currentOption) {
    return filteredOptions;
  }

  return [
    currentOption,
    ...filteredOptions.filter((option) => option.slug !== currentSlug),
  ];
}

function toggleValue<T>(values: T[], value: T, checked: boolean): T[] {
  if (checked) {
    return values.includes(value) ? values : [...values, value];
  }

  return values.filter((candidate) => candidate !== value);
}

function relationshipLabel(relationship: GalaxyNode["detail"]["relationToFocus"]) {
  if (relationship === "focus") {
    return "Focus";
  }

  return galaxyRelationshipOptions.find((option) => option.relationship === relationship)?.label ?? relationship;
}

function legendColor(relationship: GalaxyRelationToggle) {
  switch (relationship) {
    case "users":
      return edgeColors.used_by;
    case "crew":
      return edgeColors.crew;
    case "type":
      return edgeColors.typed_as;
    case "abilities":
      return edgeColors.classified_as;
    case "similar":
      return edgeColors.similar_to;
  }
}

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
