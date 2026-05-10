# Fruit Enrichment

`fruits.json` adds local curation that the One Piece API does not provide.
Entries are merged during `npm run data:fetch` and validated by
`npm run data:validate`.

## Supported Fields

- `abilityClasses` - normalized power classes such as spatial manipulation,
  elemental transformation, mobility, utility, or transformation.
- `combatRoles` - combat/function roles used by detail, graph, and comparison
  views.
- `tags` - searchable labels that also support Explorer filters and graph
  relationships.
- `strengths` and `weaknesses` - detail-page copy.
- `awakeningStatus` and `canonStatus` - enum-like classification values.
- `subjectiveScores` - one-to-five curated comparison scores for offense,
  defense, mobility, utility, range, battlefield control, complexity, and
  narrative impact.
- `spoiler` - reveal level plus first known arc/chapter/episode and related
  reveal metadata.

## Validation

The validator rejects invalid enum values, malformed score ranges, and negative
reveal progress values. Keep enrichment values stable and explicit because
route metadata and comparison scoring use these reveal fields.

## Offline Behavior

Enrichment is merged into both live API refresh output and fixture fallback
output, so local builds, tests, and dev-server flows keep the same shape when
network access is unavailable.
