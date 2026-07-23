# Database migration workflow

`src/db/schema.ts` is the schema source of truth. The committed `drizzle/` folder
is the immutable migration history used to construct every database.

## Daily workflow

1. Change `src/db/schema.ts`.
2. Create a named migration: `pnpm db:generate -- --name add_statement_dates`.
3. Review the generated SQL and metadata under `drizzle/`.
4. Run `pnpm db:check`.
5. Commit the schema change and every generated `drizzle/` file together.
6. Apply with `pnpm db:migrate` in the deployment job.

Drizzle stores successful migrations in its database migration journal. Therefore
`db:migrate` executes only SQL files that have not already been recorded there.

## Rules

- Never edit, rename, or delete an applied migration.
- Do not use `db:push:prototype` outside a disposable local database; it bypasses
  the reviewed migration history.
- Do not run remote Neon migrations from the installed desktop application. Run
  them once from CI or an operator-controlled release process.
- Seed scripts must be explicit and idempotent. They are not application startup
  work.
- `db/schema.sql` is legacy reference material and must not be executed alongside
  Drizzle migrations. It will be removed after its contents are fully reconciled
  with the committed migration history.
