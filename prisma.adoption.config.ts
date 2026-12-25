import { defineConfig as definePostgresConfig } from "@prisma/orm-postgres/config";
import dotenv from "dotenv";
import { definePrismaConfig } from "prisma/config";

dotenv.config({ path: [".env.local", ".env"], quiet: true });

export default definePrismaConfig({
  orm: definePostgresConfig({
    // One-time adoption of the verified historical schema. Normal migrations
    // always use prisma.config.ts and the current application contract.
    contract: "prisma8/adoption-contract.ts",
    output:
      "migrations/snapshots/c303f01db374744bae0c5717335879ffb7abe1d9c25660d612c4aa0de6f60a36",
    migrations: { dir: "migrations" },
    db: { connection: process.env.DATABASE_URL },
  }),
});
