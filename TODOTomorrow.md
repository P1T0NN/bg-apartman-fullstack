# TODO: Production launch

Full runbook: `docs/ProductionMigrationPlan.md`.

## Where we are

- The old production data is in v2 dev (`precious-retriever-117`) and was checked by hand.
- The migration code and staging tables are removed. v2 dev's data will be copied to v2 prod as it is.
- Nothing is committed yet. `.env.local` points to v2 dev.

## Next

- [ ] Remove test data from v2 dev (listing 179 if it was a test, test bookings/favorites) and delete the 4 empty `migration*` tables in the dashboard.
- [ ] Commit.
- [ ] Send Claude the v2 **production** deployment name; set its Convex env vars yourself (R2 values from `.env`).
- [ ] Copy to prod: deploy, export dev, copy photos, import, check, Vercel preview, switch env, pause the old deployment.
- [ ] Afterwards: delete `scripts/copy-listing-images.ts`, `production-db-backup/`, `migration-output/`.
