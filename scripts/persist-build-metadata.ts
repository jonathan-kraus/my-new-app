import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import type { BuildMetadata } from "../src/lib/version/build";

dotenv.config({ path: [".env.local", ".env"], quiet: true });

const file = path.join(process.cwd(), ".version", "build.json");
const metadataJson =
  process.env.BUILD_METADATA_JSON ?? fs.readFileSync(file, "utf8");
const metadata = JSON.parse(metadataJson) as BuildMetadata;
const { db8 } = await import("../src/lib/db.prisma8");

try {
  const current = await db8.orm.public.RuntimeConfig.where({
    key: "build.metadata",
  }).first();
  const value = JSON.stringify(metadata);
  const now = new Date().toISOString();

  if (current) {
    if (current.value === value) {
      console.log("Build metadata is already current in the database");
    } else {
      await db8.orm.public.RuntimeConfig.where({
        key: "build.metadata",
      }).updateFirst({
        value,
        updatedAt: now,
      });
      console.log("Build metadata updated in the database");
    }
  } else {
    await db8.orm.public.RuntimeConfig.create({
      key: "build.metadata",
      value,
      updatedAt: now,
    });
    console.log("Build metadata created in the database");
  }
} finally {
  await db8.close();
}
