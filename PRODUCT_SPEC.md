# Devil Fruit Power System Explorer — Product Spec

## 1. Concept

Devil Fruit Power System Explorer is an interactive visualization tool for exploring every known Devil Fruit, its type, user, abilities, relationships, and power-system patterns.

The product should feel like a visual encyclopedia, power taxonomy, character database, and theory board for Devil Fruits.

The One Piece API is the base data source. The fruit endpoint exposes fruit `id`, `name`, `roman_name`, `type`, `description`, `filename`, and `technicalFile`, and supports listing fruits, retrieving a fruit by ID, searching by name/type, and counting fruits.

The character endpoint is used to connect Devil Fruits to known users. Character objects can include a nested `fruit` object plus crew, bounty, age, job, size, birthday, and status.

API references:

- Fruits: https://api-onepiece.com/en/documentation/2-fruit
- Characters: https://api-onepiece.com/en/documentation/13-character

## 2. Core User Experience

Primary user flows:

```text
Browse fruits -> filter by type -> open fruit detail -> see known user -> compare to similar fruits
Search character -> see their fruit -> explore fruit type -> compare users
Open graph mode -> see fruit clusters -> click fruit/user nodes -> inspect relationships
```

The app has three main modes:

```text
1. Explorer Mode
2. Comparison Mode
3. Graph Mode, branded in UI as Fruit Galaxy
```

## 3. MVP Feature Set

### 3.1 Fruit Explorer

A searchable, filterable grid of all Devil Fruits.

Each fruit card shows:

```text
Fruit name
Romanized name
Fruit type
Short description preview
Image, if available from filename/technicalFile
Known user, if mapped through character data
```

Filters:

```text
Type: Paramecia / Zoan / Logia / Ancient Zoan / Mythical Zoan / Unknown
Has known user
No known user
Crew affiliation
Bounty range of user
Character status
```

Sorts:

```text
Alphabetical
Fruit type
User bounty
User crew
User status
```

API usage:

```text
GET https://api.api-onepiece.com/v2/fruits/en
GET https://api.api-onepiece.com/v2/fruits/en/search/?type=...
GET https://api.api-onepiece.com/v2/characters/en
```

The app fetches all fruits and all characters, then joins character to fruit locally using `fruit.id`.

### 3.2 Fruit Detail Page

Each Devil Fruit gets a dedicated page.

Example routes:

```text
/fruits/gomu-gomu-no-mi
/fruits/{fruitId}
```

Sections:

```text
Header
- Fruit name
- Romanized name
- Type badge
- Image
- Known user

Ability Summary
- API description
- Clean rewritten summary
- Strengths
- Weaknesses
- Combat applications

Known User
- Character name
- Crew
- Job/role
- Bounty
- Status
- Link to character profile

Power Classification
- Offensive
- Defensive
- Mobility
- Utility
- Environmental
- Transformation
- Summoning/control
- Hax/reality manipulation

Similar Fruits
- Same type
- Similar ability keywords
- Similar combat role
```

The API-provided fruit fields are simple, so the Power Classification section must come from a local enrichment layer, not only the API.

### 3.3 Type Taxonomy View

A visual taxonomy of the Devil Fruit system.

```text
Devil Fruits
|- Paramecia
|  |- Body modification
|  |- Substance generation
|  |- Environment manipulation
|  |- Conceptual / hax
|  `- Production / creation
|- Zoan
|  |- Standard Zoan
|  |- Ancient Zoan
|  |- Mythical Zoan
|  `- Artificial Zoan
`- Logia
   |- Elemental transformation
   |- Intangibility
   `- Environmental dominance
```

The API has a `type` field for fruits, but the app must normalize values because fan APIs can contain inconsistent category strings.

Example normalized type mapping:

```ts
const fruitTypeMap = {
  Paramecia: "Paramecia",
  Logia: "Logia",
  Zoan: "Zoan",
  "Zoan Antique": "Ancient Zoan",
  "Zoan Mythique": "Mythical Zoan",
  Smile: "Artificial Zoan",
};
```

### 3.4 Devil Fruit Galaxy

The signature visualization is a force or node graph where:

```text
Fruit nodes = Devil Fruits
Character nodes = users
Crew nodes = crews
Type nodes = Paramecia / Zoan / Logia
Ability tag nodes = enriched classes/tags
```

Edges:

```text
Fruit -> belongs_to -> Type
Character -> ate -> Fruit
Character -> belongs_to -> Crew
Fruit -> similar_to -> Fruit
```

Visual clusters:

```text
Logia fruits cluster together
Zoans cluster by animal/mythology
Paramecia cluster by ability type
Crew members cluster near crew
```

Clicking a node opens a side panel.

Node size:

```text
Fruit node size = number of connected concepts or user bounty
Character node size = bounty
Crew node size = total known Devil Fruit users
```

Recommended libraries:

```text
React Flow for polished product feel
D3 force simulation if graph should feel more organic
```

### 3.5 Fruit Comparison Tool

Users can compare two to four fruits.

Example comparisons:

```text
Mera Mera no Mi vs Magu Magu no Mi
Gomu Gomu no Mi vs Mochi Mochi no Mi
Ope Ope no Mi vs Hobi Hobi no Mi
```

Comparison table:

```text
Name
Type
Known user
Crew
Primary power
Range
Mobility
Defense
Offense
Utility
Awakening status
Weaknesses
Narrative impact
```

Useful computed fields:

```text
user_bounty
user_crew
user_status
fruit_type
description_keywords
similarity_score
```

## 4. Data Model

### 4.1 API Fruit Model

```ts
type ApiFruit = {
  id: number;
  name: string;
  roman_name: string;
  type: string;
  description: string;
  filename: string;
  technicalFile: string;
};
```

### 4.2 API Character Model

```ts
type ApiCharacter = {
  id: number;
  name: string;
  job: string;
  size: string;
  birthday: string;
  age: string;
  bounty: string;
  status: string;
  crew: ApiCrew | null;
  fruit: ApiFruit | null;
};

type ApiCrew = {
  id: number;
  name: string;
  description: string;
  status: string;
  number: string;
  roman_name: string;
  total_prime: string;
  is_yonko: string;
};
```

### 4.3 App-Level Fruit Model

```ts
type Fruit = {
  id: number;
  slug: string;
  name: string;
  romanName: string;
  rawType: string;
  normalizedType: FruitType;
  description: string;
  imageUrl?: string;
  technicalImageUrl?: string;
  user?: CharacterSummary;
  tags: FruitTag[];
  abilityClasses: AbilityClass[];
  combatRoles: CombatRole[];
  weaknesses: string[];
  strengths: string[];
  awakeningStatus: "confirmed" | "implied" | "not_confirmed" | "unknown";
  canonStatus: "canon" | "non_canon" | "unknown";
  similarityVector?: number[];
  similarFruitIds: number[];
  spoiler: {
    firstKnownArc?: string;
    firstKnownChapter?: number;
    firstKnownEpisode?: number;
    revealLevel: "safe" | "moderate_spoiler" | "major_spoiler";
  };
};
```

Enums:

```ts
type FruitType =
  | "Paramecia"
  | "Zoan"
  | "Ancient Zoan"
  | "Mythical Zoan"
  | "Artificial Zoan"
  | "Logia"
  | "Unknown";

type AbilityClass =
  | "body_modification"
  | "elemental_transformation"
  | "animal_transformation"
  | "mythical_transformation"
  | "substance_generation"
  | "environment_manipulation"
  | "spatial_manipulation"
  | "soul_manipulation"
  | "time_or_age_manipulation"
  | "gravity_manipulation"
  | "healing"
  | "control"
  | "summoning"
  | "conceptual_hax"
  | "utility";

type CombatRole =
  | "offense"
  | "defense"
  | "mobility"
  | "support"
  | "battlefield_control"
  | "assassination"
  | "crowd_control"
  | "recon"
  | "healing"
  | "utility";

type FruitTag =
  | "awakening_confirmed"
  | "high_destructive_power"
  | "high_utility"
  | "rare"
  | "mythical"
  | "ancient"
  | "elemental"
  | "body_based"
  | "medical"
  | "spatial"
  | "soul"
  | "toon_force"
  | "weather"
  | "poison"
  | "gravity"
  | "ice"
  | "fire"
  | "lightning"
  | "darkness";
```

## 5. Data Pipeline

### 5.1 Fetch

Nightly or on-demand job:

```text
1. Fetch all fruits
2. Fetch all characters
3. Normalize fruit types
4. Join characters to fruits
5. Parse bounties into numbers
6. Generate slugs
7. Apply manual enrichment
8. Compute similarity scores
9. Store in database or local JSON for MVP
```

Required API calls:

```text
GET /v2/fruits/en
GET /v2/characters/en
```

Optional API calls:

```text
GET /v2/fruits/en/count
GET /v2/characters/en/search/?name=...
GET /v2/fruits/en/search/?type=...
```

### 5.2 Normalize

Important normalization tasks:

```text
Trim whitespace
Normalize type names
Convert bounty strings to numbers
Convert unknown/empty fruit objects to null
Generate slugs from roman_name or name
Deduplicate fruits by id
Deduplicate characters by id
```

Bounty parsing example:

```ts
function parseBounty(value: string | null | undefined): number | null {
  if (!value) return null;
  const cleaned = value.replace(/[^\d]/g, "");
  if (!cleaned) return null;
  return Number(cleaned);
}
```

### 5.3 Enrichment Layer

Create a local file:

```text
data/enrichment/fruits.json
```

Example:

```json
{
  "1": {
    "abilityClasses": ["body_modification", "toon_force", "mythical_transformation"],
    "combatRoles": ["offense", "defense", "mobility"],
    "tags": ["mythical", "body_based", "awakening_confirmed"],
    "awakeningStatus": "confirmed",
    "strengths": [
      "Extreme physical flexibility",
      "High durability",
      "Creative combat scaling"
    ],
    "weaknesses": [
      "Standard sea weakness",
      "Requires user creativity"
    ],
    "spoiler": {
      "revealLevel": "major_spoiler"
    }
  }
}
```

The app must not rely only on the API description for power classification. The API is the canonical seed, then local enrichment makes the explorer valuable.

## 6. Main Screens

### 6.1 Home Dashboard

Purpose: give instant visual overview.

Sections:

```text
Hero
- Search bar
- Random Fruit button
- Compare Fruits button
- Graph Mode button

Stats
- Total fruits
- Paramecia count
- Zoan count
- Logia count
- Fruits with known users
- Fruits without known users

Type Distribution Chart
- Pie or bar chart

Featured Clusters
- Elemental fruits
- Mythical Zoans
- Reality-bending Paramecia
- Medical/support fruits
```

### 6.2 Fruit Grid

Route:

```text
/fruits
```

Components:

```text
SearchInput
TypeFilter
TagFilter
KnownUserFilter
CrewFilter
BountyRangeFilter
FruitCardGrid
SortDropdown
```

Fruit card design:

```text
[Image]
Gomu Gomu no Mi
Hito Hito no Mi, Model: Nika
Type: Mythical Zoan
User: Monkey D. Luffy
Tags: Mobility, Body, Awakening
```

### 6.3 Fruit Detail

Route:

```text
/fruits/:slug
```

Page layout:

```text
Left column:
- Fruit image
- Type badge
- Known user card
- Quick stats

Main column:
- Description
- Ability breakdown
- Strengths
- Weaknesses
- Combat roles
- Similar fruits
- Related characters
- Spoiler metadata

Right column:
- Mini graph
- Compare button
- Source/API data inspector
```

### 6.4 Graph Mode

Route:

```text
/graph
```

Controls:

```text
Show/hide fruit nodes
Show/hide character nodes
Show/hide crew nodes
Filter by fruit type
Filter by crew
Filter by bounty range
Filter by ability class
Search node
Reset graph
```

Node types:

```text
Fruit node
Character node
Crew node
Type node
Ability tag node
```

Graph interactions:

```text
Click node -> side panel
Double click node -> detail page
Hover edge -> relationship label
Drag cluster -> rearrange
Filter -> animate graph update
```

### 6.5 Comparison Page

Route:

```text
/compare?fruits=1,2,3
```

Features:

```text
Add fruit
Remove fruit
Comparison matrix
Radar chart
Ability overlap
User comparison
Type differences
```

Radar dimensions:

```text
Offense
Defense
Mobility
Utility
Range
Battlefield Control
Complexity
Narrative Impact
```

These scores are subjective/enriched and the UI must make that clear.

## 7. Similarity System

### 7.1 Simple MVP Similarity

Start with rules:

```text
+40 same normalized type
+20 shared ability class
+15 shared combat role
+10 shared tag
+10 description keyword overlap
+5 same crew/user affiliation context
```

Example:

```ts
function calculateSimilarity(a: Fruit, b: Fruit): number {
  let score = 0;
  if (a.normalizedType === b.normalizedType) score += 40;
  score += intersection(a.abilityClasses, b.abilityClasses).length * 20;
  score += intersection(a.combatRoles, b.combatRoles).length * 15;
  score += intersection(a.tags, b.tags).length * 10;
  const aWords = keywords(a.description);
  const bWords = keywords(b.description);
  score += Math.min(intersection(aWords, bWords).length * 5, 25);
  return score;
}
```

### 7.2 Better Version

Generate embeddings from descriptions and enrichment text:

```text
fruit name
type
description
ability classes
tags
strengths
weaknesses
known user combat style
```

Then use cosine similarity.

This powers:

```text
Similar fruits
Fruit galaxy layout
Search by concept
"Show me fruits like Law's"
"Show me fruits that manipulate space"
```

## 8. Spoiler-Safe Mode

Optional but important differentiator.

User settings:

```text
Current chapter
Current episode
Current arc
No spoiler mode: on/off
```

Then app hides:

```text
Future fruit reveals
True fruit names
Future users
Awakening status
Major reveal tags
Certain descriptions
```

Example:

```text
Before reveal:
Gomu Gomu no Mi
Type: Paramecia
User: Monkey D. Luffy

After reveal:
Hito Hito no Mi, Model: Nika
Type: Mythical Zoan
User: Monkey D. Luffy
```

The API does not provide first-appearance or reveal timing for fruits, so this must be manually curated.

## 9. Search Features

### 9.1 Basic Search

Search by:

```text
Fruit name
Romanized name
Type
Description
Known user
Crew
Ability tag
```

### 9.2 Natural Language Search

Examples:

```text
"fruits that control fire"
"fruits with healing powers"
"mythical zoans"
"fruits used by Straw Hats"
"fruits with confirmed awakenings"
"fruits similar to Ope Ope no Mi"
```

Implementation:

```text
MVP: keyword matching + tags
Advanced: embeddings
```

## 10. API Integration Spec

Base URL:

```text
https://api.api-onepiece.com/v2
```

Endpoints used:

```text
GET /fruits/en
GET /fruits/en/{id}
GET /fruits/en/search/?name={name}
GET /fruits/en/search/?type={type}
GET /fruits/en/count
GET /fruits/en/search/count?type={type}
GET /characters/en
GET /characters/en/{id}
GET /characters/en/search/?name={name}
GET /characters/en/search/?bounty={bounty}
GET /characters/en/crew/{id}
GET /characters/en/crew/{id}/count
```

## 11. Backend Spec

Recommended stack:

```text
Frontend: Next.js + TypeScript
Styling: Tailwind
Charts: Recharts
Graph: React Flow or Cytoscape.js
Database: SQLite for MVP, Postgres for production
ORM: Prisma
Cache job: Next.js route handler or separate Node script
Search: Fuse.js for MVP, Postgres full-text or embeddings later
```

Database tables for production:

```sql
fruits
- id
- slug
- name
- roman_name
- raw_type
- normalized_type
- description
- filename
- technical_file
- image_url
- created_at
- updated_at

characters
- id
- slug
- name
- job
- size
- birthday
- age
- bounty_raw
- bounty_number
- status
- crew_id
- fruit_id
- created_at
- updated_at

crews
- id
- slug
- name
- roman_name
- description
- status
- number
- total_prime_raw
- total_prime_number
- is_yonko
- created_at
- updated_at

fruit_enrichment
- fruit_id
- ability_classes json
- combat_roles json
- tags json
- strengths json
- weaknesses json
- awakening_status
- canon_status
- reveal_level
- first_known_arc
- first_known_chapter
- first_known_episode
- notes

fruit_similarity
- source_fruit_id
- target_fruit_id
- score
- reasons json
```

## 12. Frontend Component Spec

```text
components/
  FruitCard.tsx
  FruitTypeBadge.tsx
  FruitSearchBar.tsx
  FruitFilterPanel.tsx
  FruitGrid.tsx
  FruitDetailHeader.tsx
  FruitAbilityBreakdown.tsx
  FruitUserCard.tsx
  FruitComparisonTable.tsx
  FruitRadarChart.tsx
  FruitGraph.tsx
  FruitGraphSidePanel.tsx
  SpoilerGuard.tsx
```

## 13. MVP Build Plan

### Phase 1 — Data Foundation

Build:

```text
Fetch all fruits
Fetch all characters
Join characters to fruits
Normalize fruit types
Parse bounties
Store in local JSON or SQLite
```

Deliverable: a local data file with fruits plus known users.

### Phase 2 — Explorer UI

Build:

```text
Fruit grid
Search
Type filters
Fruit detail page
Known user card
Basic similar fruits by same type
```

Deliverable: usable Devil Fruit encyclopedia.

### Phase 3 — Visualizations

Build:

```text
Type distribution chart
Fruit comparison page
Graph mode
Similar fruit clusters
```

Deliverable: visual explorer.

### Phase 4 — Enrichment

Add:

```text
Ability classes
Combat roles
Strengths
Weaknesses
Awakening status
Spoiler metadata
Manual corrections
```

Deliverable: product that feels better than a raw API frontend.

### Phase 5 — Advanced Search

Add:

```text
Natural language search
Semantic similarity
"Find fruits like this"
"Build a custom power profile"
```

Deliverable: power-system analysis tool.

## 14. UI Direction

Fruit type colors must be distinct for:

```text
Paramecia
Zoan
Ancient Zoan
Mythical Zoan
Artificial Zoan
Logia
Unknown
```

Special visual treatments should be applied to:

```text
Mythical Zoans
Logias
Confirmed awakened fruits
Major spoiler fruits
Yonko-level users
```

Ability glyphs should cover:

```text
Fire
Ice
Lightning
Darkness
Light
Rubber/body
Soul
Space
Gravity
Poison
Healing
Animal
Myth
Weapon
Control
```

Graph mode should be named Fruit Galaxy in the UI.

## 15. Example User Stories

```text
As a fan, I want to filter all Mythical Zoan fruits so I can compare rare transformations.
As a fan, I want to search "fire" and see all fire/heat-related fruits.
As a fan, I want to compare two fruits so I can understand how their abilities differ.
As a content creator, I want a graph of related fruits so I can make theory videos faster.
As a spoiler-sensitive reader, I want to hide future reveals beyond my current chapter.
As a power-scaler, I want to sort fruit users by bounty and crew affiliation.
```

## 16. What Makes It Valuable

The API gives the base database. Product value comes from added layers:

```text
1. Visual clustering
2. Fruit-user-crew graph
3. Ability classification
4. Similarity scoring
5. Spoiler-safe reveal mode
6. Comparison tool
7. Search by power concept
```

Without those layers, it is just a One Piece API frontend. With those layers, it becomes a visual operating system for understanding Devil Fruits.

## 17. Best MVP Definition

The first version should be:

```text
A Next.js app where users can browse all Devil Fruits, filter by type, open a fruit detail page, see the known user/crew/bounty, and explore a graph connecting fruits, users, crews, and fruit types.
```

MVP acceptance criteria:

```text
- All fruits load from the API
- All characters load from the API
- Fruits are joined to users
- Users can search fruits by name
- Users can filter by fruit type
- Each fruit has a detail page
- Each fruit detail page shows known user if available
- There is a chart showing fruit type distribution
- There is a graph showing fruit -> user -> crew relationships
- App works without exposing major spoilers unless spoiler mode is off
```

## 18. Harness Planning Notes

The project should be planned as a sequence of runnable, testable sprints. Recommended sprint dependency order:

```text
1. App scaffold with static local fixture data and test/lint scripts.
2. Data pipeline and normalization, including API fetching behind a script and stable cached output.
3. Explorer dashboard and fruit grid with search/filter/sort.
4. Fruit detail route with user card, classification, user portrait, and basic similarity.
5. Fruit Galaxy graph connecting fruit, user, crew, and type nodes.
6. Comparison page with two-to-four fruit selection and subjective/enriched score display.
7. Enrichment and spoiler-safe mode.
8. Production readiness pass: tests, accessibility checks, loading/error states, and documentation.
```

Every sprint should leave the app runnable with `npm` scripts and verifiable by automated tests or browser checks. If the live API is unavailable, the app must degrade to checked-in fixture/cache data so evaluation is not blocked by the network.
