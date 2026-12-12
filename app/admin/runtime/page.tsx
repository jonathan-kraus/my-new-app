/*
 * @FilePath: \my-new-app\app\admin\runtime\page.tsx
 * @LastEditTime: 2026-08-06 00:16:21
 */
// app/admin/runtime/page.tsx
import { db8 } from "@/lib/db.prisma8";
import { buildPageUniversalContext } from "@/lib/log/build-universal-context";
import { logj } from "@/lib/log/logj";
import { RuntimeAccessError, requireRuntimeAdmin } from "@/lib/runtime/admin";
import { ConfigTable } from "./ConfigTable";
import { EmailThrottleCountdown } from "./EmailThrottleCountdown";

// Make this page fully dynamic so DB reads happen on every request
export const dynamic = "force-dynamic";

export default async function RuntimeAdminPage() {
  try {
    await requireRuntimeAdmin();
  } catch (error) {
    if (error instanceof RuntimeAccessError) {
      return (
        <p role="alert" className="p-6">
          {error.message}
        </p>
      );
    }
    throw error;
  }
  const configs = await db8.orm.public.RuntimeConfig.orderBy((config) =>
    config.key.asc(),
  ).all();
  const editableConfigs = configs.filter(
    (config) => config.key !== "build.metadata",
  );

  let jei = 0;
  const lastSent =
    configs.find((c) => c.key === "email.last_sent_at")?.value ?? null;
  const throttle = Number(
    configs.find((c) => c.key === "email.throttle.minutes")?.value ?? "0",
  );
  const built = await buildPageUniversalContext("RUNTIME", "/admin/runtime");

  await logj({
    domain: "Jonathan",
    level: "info",
    message: `** Runtime Admin Page **`,
    file: "app/admin/runtime/page.tsx",
    line: 41,
    payload: {
      lastsent: lastSent,
      throttle: throttle,
    },
    meta: { built: { ...built, eventIndex: ++jei } },
  });
  return (
    <div className="max-w-3xl mx-auto py-10 space-y-6">
      <h1 className="text-3xl font-bold text-white">Runtime Controls</h1>
      <EmailThrottleCountdown lastSent={lastSent} throttleMinutes={throttle} />

      <p className="text-white/60">Live feature flags & runtime settings</p>

      <ConfigTable configs={editableConfigs} />
    </div>
  );
}
