# Content and Super Admin

## Delivered
- 400 programmatic editorial drafts, 100 keyword targets, 5 topic clusters.
- Four formats per target: practical plan, checklist, conversation guide, reflection.
- Search, pagination, article preview, Markdown/JSON/CSV export and protected batch import in `/admin` > Search & content.
- DAU today, WAU over 7 calendar days, MAU over 30 calendar days from distinct authenticated user IDs in the Supabase analytics RPC. Counts use database calendar boundaries, not anonymous website visitors. Empty periods show zero; values are not fabricated.
- Public article canonical URLs, Article JSON-LD, answer-first sections and source links when supplied. Sitemap and `llms.txt` include only published resources.

## Commands
`node scripts/generate-content.mjs` creates `editorial-export/articles/`, JSON and keyword CSV.
`node --test scripts/content.test.mjs` verifies inventory, slugs, links and publishing gates.

The private Supabase queue requires migration `20261204234801_editorial_bulk_import.sql` after the existing admin migrations. Batches are capped at 50 documents. Import preserves reviewed/published records, resets generated review claims and cannot publish. Failed imports can be retried without duplicating slugs.

## Review and Publish
Drafts are not clinically reviewed and should not be indexed as authoritative medical guidance. Read each article, consolidate overlapping search intent, verify linked sources and add original value. No search ranking, AI citation or GEO placement is guaranteed. Keywords are targets, not claims of search volume; unreported volumes are unknown, not zero.

Place complete revised article documents in `editorial-approvals.json`, retaining their known slugs. Set `status: published`, real `reviewedBy`, `reviewedAt` and all four quality flags only after review. Remove the draft disclosure and set publication metadata truthfully. Run `node scripts/prepare-published-content.mjs`, `node scripts/generate-seo.mjs` and export/deploy the website. Removing an approval unpublishes it on the next build. Admin draft import is NOT website publication. The source-controlled approvals are the publication record for the current static Expo architecture.

## Admin Access
The Supabase dashboard owner is not automatically an app administrator. The app login must exist and be verified, then be explicitly added to the private allowlist. No client-side email check or editable user metadata grants access.

`DATABASE_URL=... node scripts/grant-admin.mjs APP_LOGIN_EMAIL SUPABASE_PROJECT_REF`

This checks the target project and verified app identity. Supply credentials through the environment only. A trusted database operator can equivalently provision the confirmed identity in `private.qb_admin_allowlist` through the connected Supabase project. Never grant every signed-in user admin rights.

## Verification
`supabase/tests/editorial_fixture.sql` runs only in an empty, disposable local PostgreSQL database. It tests DAU/WAU/MAU, non-admin denial, private draft isolation, idempotent import and preservation of reviewed records. It is not a production seed.
