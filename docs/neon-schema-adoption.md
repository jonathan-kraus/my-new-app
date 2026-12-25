# Unified Neon contract

`prisma8/contract.prisma` is the current application contract, including the
MBTA models. The application and MBTA service share `db8` from
`src/lib/db.prisma8.ts`, along with its generated types and connection pool.
The CLI loads `.env.local` before `.env`.

The contract artifacts are emitted to `generated/prisma8`. The configured Neon
database has been verified against that contract. The repository currently has
no migration packages; the `db` ref and current contract snapshot record the
database's present state. This keeps historical migration files out of the
repository while preserving the schema baseline needed for future changes.

## Future schema changes

Edit `prisma8/contract.prisma`, emit the artifacts, and plan from the current
database ref:

```sh
pnpm exec prisma contract emit
pnpm exec prisma migration plan --name describe_your_change
# Review the generated migration package before applying it.
pnpm exec prisma db migrate --advance-ref db
```

Because there are no migration packages yet, Prisma may write a baseline for
the currently signed contract along with the requested schema change. Review
the plan before applying it. Commit the contract, emitted artifacts, new
migration package, snapshot, and updated `migrations/app/refs/db.json` together.

To check the live database without changing it, run:

```sh
pnpm exec prisma db verify
```
