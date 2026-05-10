import { readFileSync } from "node:fs";
import { join } from "node:path";
import { validateFruitEnrichmentMap } from "../src/lib/enrichment-validation";

const enrichmentPath = join(process.cwd(), "data/enrichment/fruits.json");
const parsed = JSON.parse(readFileSync(enrichmentPath, "utf8")) as unknown;
const errors = validateFruitEnrichmentMap(parsed);

if (errors.length > 0) {
  console.error("Invalid fruit enrichment:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("Fruit enrichment validation passed.");
