export type FruitType =
  | "Paramecia"
  | "Zoan"
  | "Ancient Zoan"
  | "Mythical Zoan"
  | "Artificial Zoan"
  | "Logia"
  | "Unknown";

export type AbilityClass =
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

export type CombatRole =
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

export type FruitTag =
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

export type AwakeningStatus =
  | "confirmed"
  | "implied"
  | "not_confirmed"
  | "unknown";

export type CanonStatus = "canon" | "non_canon" | "unknown";

export type RevealLevel = "safe" | "moderate_spoiler" | "major_spoiler";

export type SpoilerMetadata = {
  firstKnownArc?: string;
  firstKnownChapter?: number;
  firstKnownEpisode?: number;
  safeName?: string;
  safeRomanName?: string;
  safeDescription?: string;
  sensitiveTerms?: string[];
  revealLevel: RevealLevel;
};

export type SubjectiveComparisonScores = {
  offense?: number;
  defense?: number;
  mobility?: number;
  utility?: number;
  range?: number;
  battlefieldControl?: number;
  complexity?: number;
  narrativeImpact?: number;
};

export type CrewSummary = {
  id: number;
  slug: string;
  name: string;
  romanName?: string;
  status?: string;
  isYonko?: boolean;
};

export type CharacterSummary = {
  id: number;
  slug: string;
  name: string;
  job?: string;
  bounty?: string;
  bountyNumber?: number | null;
  status?: string;
  crew?: CrewSummary;
};

export type CachedCharacter = CharacterSummary & {
  fruitId?: number;
};

export type Fruit = {
  id: number;
  slug: string;
  name: string;
  romanName: string;
  localizedName?: string;
  rawType: string;
  normalizedType: FruitType;
  zoanSubtype?: "Standard" | "Ancient" | "Mythical" | null;
  description: string;
  imageUrl?: string;
  technicalImageUrl?: string;
  imageSourceUrl?: string;
  imageCredit?: string;
  imageLicenseNote?: string;
  user?: CharacterSummary;
  users: string[];
  tags: FruitTag[];
  abilityClasses: AbilityClass[];
  combatRoles: CombatRole[];
  weaknesses: string[];
  strengths: string[];
  awakeningStatus: AwakeningStatus;
  canonStatus: CanonStatus;
  firstAppearance?: string | null;
  previousUser?: string | null;
  sourcePower?: number | null;
  sourceRarity?: number | null;
  sourceFruitId?: string;
  sourceListUrl?: string;
  subjectiveScores?: SubjectiveComparisonScores;
  similarityVector?: number[];
  similarFruitIds: number[];
  spoiler: SpoilerMetadata;
};

export type ApiFruit = {
  id: number;
  name: string;
  roman_name: string;
  localizedName?: string;
  type: string;
  zoanSubtype?: "Standard" | "Ancient" | "Mythical" | null;
  description: string;
  filename: string;
  technicalFile: string;
  imageSourceUrl?: string;
  imageCredit?: string;
  imageLicenseNote?: string;
  users?: string[];
  awakeningStatus?: string;
  canonStatus?: string;
  firstAppearance?: string | null;
  previousUser?: string | null;
  sourcePower?: number | null;
  sourceRarity?: number | null;
  sourceFruitId?: string;
  sourceListUrl?: string;
};

export type ApiCrew = {
  id: number;
  name: string;
  description: string;
  status: string;
  number: string;
  roman_name: string;
  total_prime: string;
  is_yonko: string;
};

export type ApiCharacter = {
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

export type FixtureCrew = {
  id: number;
  slug: string;
  name: string;
  romanName?: string;
  description?: string;
  status?: string;
  number?: string;
  totalPrime?: string;
  isYonko?: boolean;
};

export type FixtureCharacter = {
  id: number;
  slug: string;
  name: string;
  job?: string;
  bounty?: string;
  bountyNumber?: number | null;
  status?: string;
  crewId?: number;
  fruitId?: number;
};

export type FixtureFruit = Omit<Fruit, "user"> & {
  userId?: number;
};

export type TableFruitRecord = {
  id: string;
  name: string;
  localizedName?: string;
  type: "Paramecia" | "Zoan" | "Logia";
  zoanSubtype?: "Standard" | "Ancient" | "Mythical" | null;
  users?: string[];
  awakeningStatus?: string;
  abilitySummary?: string;
  description?: string;
  canonStatus?: string;
  firstAppearance?: string | null;
  notes?: string;
  previousUser?: string | null;
  sourceType?: string;
  sourcePower?: number | null;
  sourceRarity?: number | null;
  sourceFruitId?: string;
  sourceListUrl?: string;
  imageUrl?: string;
  imageSourceUrl?: string;
  imageCredit?: string;
  imageLicenseNote?: string;
};

export type TableFruitCatalog = {
  lastUpdated?: string;
  recordCountTarget?: number;
  notes?: string;
  sourceUrls?: string[];
  records: TableFruitRecord[];
};

export type FruitEnrichment = Partial<
  Pick<
    Fruit,
    | "tags"
    | "abilityClasses"
    | "combatRoles"
    | "weaknesses"
    | "strengths"
    | "awakeningStatus"
    | "canonStatus"
    | "subjectiveScores"
    | "similarityVector"
  >
> & {
  spoiler?: Partial<SpoilerMetadata>;
};

export type FruitEnrichmentMap = Record<string, FruitEnrichment>;

export type CacheSource = "api" | "fixtures" | "catalog";

export type CacheMetadata = {
  source: CacheSource;
  generatedAt: string;
  fruitCount: number;
  characterCount: number;
  crewCount: number;
};

export type FruitGraphNode = {
  id: string;
  type: "fruit" | "character" | "crew" | "fruit_type";
  label: string;
};

export type FruitGraphEdge = {
  id: string;
  source: string;
  target: string;
  relation: "belongs_to" | "ate" | "member_of" | "similar_to";
};

export type FruitGraph = {
  nodes: FruitGraphNode[];
  edges: FruitGraphEdge[];
};

export type NormalizedCache = {
  metadata: CacheMetadata;
  fruits: Fruit[];
  characters: CachedCharacter[];
  crews: CrewSummary[];
  graph: FruitGraph;
};
