/*
 * @FilePath: \my-new-app\scripts\collect-build-metadata.js
 * @LastEditTime: 2026-07-29 15:31:06
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { format } from "date-fns";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);
dotenv.config({ path: [".env.local", ".env"], quiet: true });

const projectRoot = path.resolve(__dirname, "..");
function run(cmd) {
  try {
    return execSync(cmd).toString().trim();
  } catch {
    return "unknown";
  }
}

// Safe resolver for packages without a CLI (or when CLI output is messy)
function safeVersion(pkg) {
  try {
    const pkgJsonPath = require.resolve(`${pkg}/package.json`, {
      paths: [projectRoot],
    });
    const pkgJson = require(pkgJsonPath);
    return pkgJson.version ?? "Junknown";
  } catch (err) {
    console.log("Failed to resolve", pkg, err);
    return "Kunknown";
  }
}

const metadata = {
  timestamp: format(new Date(), "MM/dd/yy HH:mm"),
  git: {
    commit: run("git rev-parse HEAD"),
    branch: run("git rev-parse --abbrev-ref HEAD"),
  },
  tools: {
    node: run("node --version"),
    pnpm: run("pnpm --version"),
    next: run("pnpm exec next --version"),
    typescript: run("pnpm exec tsc --version"),
    biome: run("pnpm exec biome --version"),

    // ⭐ Added: openmeteo
    openmeteo: safeVersion("openmeteo"),

    // ⭐ Added: prisma (recommended: package.json version)
    prisma: safeVersion("prisma"),
  },
};

const outDir = path.join(process.cwd(), ".version");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "build.json");
let shouldWriteFile = true;

// The commit and timestamp change on every run. Only refresh the file when a
// tracked tool version changes, so ordinary commits do not create metadata churn.
try {
  const previous = JSON.parse(fs.readFileSync(outFile, "utf8"));
  if (JSON.stringify(previous.tools) === JSON.stringify(metadata.tools)) {
    shouldWriteFile = false;
    console.log(
      "Build tool versions are unchanged; .version/build.json was not updated",
    );
  }
} catch {
  // Missing or invalid metadata should be regenerated below.
}

if (shouldWriteFile) {
  fs.writeFileSync(outFile, JSON.stringify(metadata, null, 2));
  console.log("Build metadata written to .version/build.json");
}

execSync("pnpm exec tsx ./scripts/persist-build-metadata.ts", {
  stdio: "inherit",
  env: { ...process.env, BUILD_METADATA_JSON: JSON.stringify(metadata) },
});
