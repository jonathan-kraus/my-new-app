import type { EphemerisSnapshot } from "@/lib/ephemeris/types";
export const dynamic = "force-dynamic";

import { db8 } from "@/lib/db.prisma8";
import { getEphemerisSnapshot } from "@/lib/ephemeris/getEphemerisSnapshot";
import { staticUniversalContext } from "@/lib/log/buildj";
import { logj } from "@/lib/log/logj";
import type { BuildMetadata } from "@/lib/version/build";
import { getBuildMetadata } from "@/lib/version/build";
import { getRecentActivity } from "./github";
import { getVercelDeployments } from "./vercel";

export interface VercelDeploymentsResponse {
  deployments: unknown[];
  pagination: unknown;
}

export interface DashboardData {
  vercel: VercelDeploymentsResponse | null;
  github: unknown[] | null;
  astronomy: EphemerisSnapshot | null;
  build: BuildMetadata;
  system: { generatedAt: string };
}
const built = staticUniversalContext("Dashboard");
let jei = 0;
export async function logDashboardAstronomy(snapshot: unknown) {
  await logj({
    domain: "DashboardAstronomy",
    level: "info",
    message: "Dashboard Astronomy snapshot",
    file: "src/lib/dashboard.ts",
    line: 27,
    payload: { some: "data1", snapshot },
    meta: { built: { ...built, eventIndex: ++jei } },
  });
}

export async function getDashboardData(): Promise<DashboardData> {
  const [vercelResult, githubResult, astronomyResult] = await Promise.all([
    safe<VercelDeploymentsResponse>(() => getVercelDeployments()),
    safe(() => getRecentActivity("Jonathan-kraus")),
    safe(() => getEphemerisSnapshot("KOP")),
  ]);

  const vercel = vercelResult.ok ? vercelResult.data : null;

  await logj({
    domain: "vercel",
    level: "info",
    message: "Dashboard Vercel deployments initial call",
    file: "src/lib/dashboard.ts",
    line: 47,
    payload: {
      vercelResultOk: vercelResult.ok,
      vercelRaw: vercel,
      vercelError: vercelResult.ok ? null : String(vercelResult.error),
      vercelCount: Array.isArray(vercel?.deployments)
        ? vercel.deployments.length
        : "not-array",
    },
    meta: { built: { ...built, eventIndex: ++jei } },
  });

  const github = githubResult.ok ? githubResult.data : [];
  const astronomy = astronomyResult.ok
    ? (astronomyResult.data.snapshot ?? null)
    : null;

  const storedBuild = await db8.orm.public.RuntimeConfig.where({
    key: "build.metadata",
  }).first();
  let build: BuildMetadata = getBuildMetadata() ?? {
    timestamp: "unknown",
    git: { commit: "unknown", branch: "unknown" },
    tools: {
      node: "unknown",
      pnpm: "unknown",
      next: "unknown",
      typescript: "unknown",
      biome: "unknown",
      openmeteo: "unknown",
      prisma: "unknown",
    },
  };
  if (storedBuild) {
    try {
      build = JSON.parse(storedBuild.value) as BuildMetadata;
    } catch {
      // Keep the file-backed build metadata as a fallback if the DB value is invalid.
    }
  }

  if (astronomy) {
    await logDashboardAstronomy(astronomy);
  }

  return {
    vercel,
    github,
    astronomy,
    build,
    system: {
      generatedAt: new Date().toISOString(),
    },
  };
}

export type SafeResult<T> =
  { ok: true; data: T } | { ok: false; error: unknown };

export async function safe<T>(fn: () => Promise<T>): Promise<SafeResult<T>> {
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (error) {
    console.error("Dashboard fetch error:", error);
    return { ok: false, error };
  }
}
