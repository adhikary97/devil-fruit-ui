import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("production smoke scripts", () => {
  it("wires concrete e2e and accessibility commands", () => {
    const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };

    expect(packageJson.scripts["test:e2e"]).toBe("node scripts/smoke-e2e.mjs");
    expect(packageJson.scripts["test:a11y"]).toBe("node scripts/smoke-a11y.mjs");
  });

  it("keeps malformed route and reveal-route checks in e2e coverage", () => {
    const smokeScript = readFileSync(join(root, "scripts/smoke-server.mjs"), "utf8");

    expect(smokeScript).toContain("/fruits/%E0%A4%A");
    expect(smokeScript).toContain("/compare?fruits=%E0%A4%A");
    expect(smokeScript).toContain("/fruits/hito-hito-no-mi-model-nika");
    expect(smokeScript).toContain("hito-hito-no-mi-model-nika");
  });

  it("checks semantic landmarks in the accessibility smoke script", () => {
    const a11yScript = readFileSync(join(root, "scripts/smoke-a11y.mjs"), "utf8");

    expect(a11yScript).toContain('html lang="en"');
    expect(a11yScript).toContain('href="#main-content"');
    expect(a11yScript).toContain("main#main-content");
    expect(a11yScript).toContain("hasAccessibleInteractiveControls");
  });
});
