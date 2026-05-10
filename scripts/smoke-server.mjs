import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";

export const smokeRoutes = [
  {
    path: "/",
    status: 200,
    includes: ["Devil Fruit Galaxy", "Browse the catalog", "Compare powers"],
  },
  {
    path: "/fruits?type=Logia",
    status: 200,
    includes: ["Catalog Grid", "Filters", "Moku Moku no Mi"],
  },
  {
    path: "/fruits/op-op-fruit",
    status: 200,
    includes: ["Op-Op Fruit", "Trafalgar D. Water Law", "Power classification", "One Piece Wiki portrait"],
  },
  {
    path: "/fruits/not-a-real-fruit",
    statuses: [200, 404],
    includes: ["Fruit not found", "Back to fruit grid"],
  },
  {
    path: "/fruits/%E0%A4%A",
    statuses: [200, 400, 404],
    includesAny: ["Fruit not found", "400: Bad Request"],
    excludes: ["URIError", "Internal Server Error", "Application error"],
  },
  {
    path: "/graph",
    status: 200,
    includes: ["Fruit Galaxy", "Focus command", "Focused neighborhood", "Keyboard users can inspect"],
  },
  {
    path: "/graph?focus=op-op-fruit",
    status: 200,
    includes: ["Fruit Galaxy", "Op-Op Fruit", "Focus command", "Similar fruits"],
  },
  {
    path: "/graph?focus=hito-hito-no-mi-model-nika",
    status: 200,
    includes: ["Hito Hito no Mi, Model: Nika", "Monkey D. Luffy"],
  },
  {
    path: "/compare?fruits=op-op-fruit,moku-moku-no-mi",
    status: 200,
    includes: ["Comparison Matrix", "Curated Subjective Radar", "Op-Op Fruit"],
  },
  {
    path: "/compare?fruits=%E0%A4%A",
    status: 200,
    includes: ["Select at least two fruits", "0/4 selected"],
    excludes: ["URIError", "Internal Server Error", "Application error"],
  },
  {
    path: "/fruits/hito-hito-no-mi-model-nika",
    status: 200,
    includes: ["Hito Hito no Mi, Model: Nika", "Monkey D. Luffy"],
  },
];

export const accessibilityRoutes = [
  "/",
  "/fruits",
  "/fruits/op-op-fruit",
  "/graph?focus=op-op-fruit",
  "/compare?fruits=op-op-fruit,moku-moku-no-mi",
];

export async function withStartedApp(run) {
  assertBuiltAppExists();
  const port = await findOpenPort();
  const nextBin = join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const child = spawn(process.execPath, [nextBin, "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";

  child.stdout.on("data", (chunk) => {
    output += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    output += chunk.toString();
  });

  try {
    await waitForServer(port, child, () => output);
    return await run(`http://127.0.0.1:${port}`);
  } finally {
    child.kill("SIGTERM");
  }
}

export async function fetchText(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, { redirect: "follow", ...options });
  const text = await response.text();
  return {
    response,
    text,
  };
}

function assertBuiltAppExists() {
  if (!existsSync(join(process.cwd(), ".next", "BUILD_ID"))) {
    throw new Error("Missing .next build output. Run `npm run build` before this smoke script.");
  }
}

async function findOpenPort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close(() => reject(new Error("Could not allocate a local port.")));
        return;
      }
      const { port } = address;
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(port, child, output) {
  const deadline = Date.now() + 20000;

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`next start exited early with code ${child.exitCode}.\n${output()}`);
    }

    try {
      const response = await fetch(`http://127.0.0.1:${port}/`, { redirect: "manual" });
      await response.arrayBuffer();
      return;
    } catch {
      await delay(250);
    }
  }

  throw new Error(`Timed out waiting for next start.\n${output()}`);
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
