# Production launch: copy v2 dev to v2 prod

Status: the old production data (`dependable-jay-812`, export of 2026-10-24) was
migrated into **v2 dev** (`precious-retriever-117`) and checked by hand. The
migration code and staging tables have been removed. v2 dev's data is now the
source for v2 prod: it is copied as it is, so anything added to the old live
site after 2026-10-24 is not carried over.

## What v2 dev holds

- 335 users (Better Auth ids), 284 Google sign-in links, 4 admins.
- 178 migrated listings (plus anything created on dev since), all on the free
  plan, cash only, with addresses set to the city guest search resolves to.
- Blocked nights and 48 newsletter subscribers.
- 2,142 listing photos in the `bgapartman-test` bucket, the 2,137 migrated ones
  under `accommodations/images/legacy-<storageId>.webp`, plus dev uploads.

## Copy to prod (not done yet)

Never use `--prod`; always name the deployment. Never write to
`dependable-jay-812`.

1. Before copying, remove test data from v2 dev (test listings, bookings,
   favorites), because the copy is exact. In the dashboard, delete the four
   empty `migration*` tables so they are not copied.
2. Set every Convex env var on v2 prod (Better Auth secret, `PUBLIC_ORIGIN` =
   real domain, Google, Resend, Turnstile, Checkout, geocoding, and the R2 values
   from `.env`: `bgapartman` bucket and its public URL). The owner sets these.
3. Deploy the code to v2 prod.
4. Export v2 dev and unzip it:
   `npx convex export --deployment precious-retriever-117 --path dev-final.zip`
5. Copy the photos the listings use into the prod bucket (skips existing ones):
   `bun --env-file=.env scripts/copy-listing-images.ts <unzipped export> --source-url <dev STORAGE_PUBLIC_URL> --bucket bgapartman`
6. Import into v2 prod:
   `npx convex import --deployment <v2 prod> --replace-all dev-final.zip`
   Then check in the dashboard that the components came along (`betterAuth`
   users, `userTotalAggregate`, `accommodationOwnerAggregate`,
   `newslettersAggregate`) and that the admin user total is 335.
7. Test on a Vercel preview pointed at v2 prod: Google sign-in as a host and as
   an admin, search Belgrade/Zlatibor/Kopaonik/Budva, photos load from the prod
   bucket, edit a listing.
8. Switch the Vercel production env (`PUBLIC_CONVEX_URL`,
   `PUBLIC_CONVEX_SITE_URL`, and `CONVEX_DEPLOY_KEY` if the build deploys
   Convex) and redeploy. The Google OAuth client must list
   `<domain>/api/auth/callback/google`; add it, remove nothing.
9. Pause the old deployment (Dashboard → Settings → Pause) so its crons stop.

## Afterwards

- Delete `scripts/copy-listing-images.ts`.
- Delete `production-db-backup/` and `migration-output/` (personal data; git
  ignored but still on disk), and the `.gitignore` entries for them.
- After 1–2 stable weeks, archive the old project.

Rollback before step 8: nothing live changed. After step 8: point the Vercel env
back at the old deployment, unpause it, and redeploy the old frontend commit.
