# Devil Fruit Galaxy

A local-first Next.js app for exploring Devil Fruits as a modern techno atlas,
graph, and comparison tool. The runtime cache is generated from the checked-in
full catalog copied from `../devil-fruit-table`, then enriched with curated
classification, reveal metadata, and joined character data. Representative fixtures
remain available as deterministic fallbacks for tests and missing cache files.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run lint
npm run test
npm run build
npm run test:e2e
npm run test:a11y
npm run data:fetch
npm run data:validate
```

- `dev` starts the Next.js development server.
- `lint`, `test`, and `build` are the production readiness checks.
- `test:e2e` starts the already-built app with `next start` and probes the
  primary routes, including Explorer filtering, detail pages, Fruit Galaxy,
  Compare, malformed fruit/compare inputs, and major reveal routes.
- `test:a11y` starts the already-built app and runs deterministic semantic
  checks for `html lang`, skip links, `main#main-content`, headings, accessible
  controls, and server-error markers on the primary routes.
- `data:fetch` refreshes `data/cache/` from the local table catalog and fixture
  character/crew joins.
- `data:validate` validates manual enrichment fields before they are merged into
  cache output.

Run `npm run build` before `test:e2e` or `test:a11y`; both smoke scripts test
the production build output rather than the development compiler.

## Data Refresh And Fallback

`npm run data:fetch` reads:

- `data/catalog/devil-fruits-table.json` for the canonical 138-fruit catalog.
- `data/fixtures/characters.json` and `data/fixtures/crews.json` for the joined
  user and crew profiles used by enriched records.

The refresh pipeline trims text, preserves source slugs, assigns deterministic
numeric ids by catalog order, normalizes fruit and Zoan subtype classifications,
joins curated characters through slug aliases, merges `data/enrichment/fruits.json`,
computes similar-fruit ids, and writes deterministic JSON to `data/cache/`.

If the catalog is unavailable, the command exits successfully by rebuilding the
same cache shape from `data/fixtures/`. App loaders in `src/lib/data/fixtures.ts`
prefer `data/cache/` and fall back to fixtures if cache files are missing or
invalid.

## Enrichment Format

Manual curation lives in `data/enrichment/fruits.json`. Entries may be keyed by
fruit id or slug and can include ability classes, combat roles, tags, strengths,
weaknesses, canon status, awakening status, subjective comparison scores,
similarity vectors, and spoiler reveal metadata.

See `data/enrichment/README.md` for field expectations and validation notes.

## Primary Routes

- `/` - atlas-first homepage with catalog stats, mode links, and embedded search.
- `/fruits` - searchable and filterable catalog grid with fruit images.
- `/fruits/[slug]` - fruit detail with fruit art, user portrait,
  classification, and similar fruits.
- `/graph` - Fruit Galaxy graph with keyboard-inspectable node controls.
- `/compare` - two-to-four fruit comparison matrix and radar summary.

Each route has explicit loading and error states. Empty filter results remain
usable without a live API.

## Project Structure

- `src/app/` - Next.js App Router routes, loading/error states, and global CSS.
- `src/components/` - Explorer, detail, graph, compare, and route-state
  components.
- `src/lib/types.ts` - app-level domain model.
- `src/lib/data/fixtures.ts` - cache-first data loading helpers.
- `src/lib/data/pipeline.ts` - normalization, enrichment merge, joining, and
  similarity helpers.
- `scripts/fetch-data.ts` - cache refresh script.
- `scripts/validate-enrichment.ts` - enrichment validation script.
- `data/catalog/` - copied canonical table catalog used by the refresh script.
- `data/cache/` - checked-in normalized app data.
- `data/enrichment/` - manual classification and reveal metadata.
- `data/fixtures/` - offline fallback seed data.

## Limitations And Future Work

- The catalog has fruit records and images, but only a small subset has curated
  character joins and manual power enrichment.
- Character profile routes are represented as targets but are not implemented.
- Graph layout is deterministic and compact; larger live API caches may need
  additional layout tuning.
- The e2e and accessibility checks are lightweight Node route probes instead of
  full Playwright browser automation, so they verify built-route behavior and
  static semantics but not pixel layout or browser accessibility-tree details.
