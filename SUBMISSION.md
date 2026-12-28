# Submission file list

## App and access

- `src/app/page.tsx` — dashboard and document lists.
- `src/app/create-document-form.tsx`, `src/app/rename-document-form.tsx` — title forms and validation feedback.
- `src/app/share-dialog.tsx`, `src/app/delete-document-button.tsx` — owner sharing and deletion controls.
- `src/app/documents/[id]/page.tsx`, `src/app/documents/[id]/document-editor.tsx` — authorization and TipTap editor.
- `src/app/forbidden.tsx` — custom HTTP 403 response page.
- `src/app/actions/documents.ts` — validated document, upload, share, rename, save, and delete actions.
- `src/app/upload-document-form.tsx` — supported file types, size checks, and upload feedback.

## Data and validation

- `prisma/schema.prisma` — `User`, `Document`, `Share`, and `ShareRole`.
- `prisma/migrations/` — tracked PostgreSQL migrations for deployments.
- `prisma/seed.mjs` — Alice and Bob demo accounts.
- `src/lib/access.ts` — pure owner/EDIT/VIEW/no-access decision.
- `src/lib/validation.ts` — title, email, and role validation.
- `src/lib/access.test.ts`, `src/lib/validation.test.ts` — Vitest coverage.

## Setup and project configuration

- `README.md` — setup, run commands, demo accounts, and test instructions.
- `ARCHITECTURE.md` — priorities, tradeoffs, and intentionally omitted scope.
- `vercel.json` — Vercel build command that runs database migrations without seeding.
- `docker-compose.yml`, `.env.example` — local PostgreSQL configuration.
- `next.config.ts`, `package.json`, `package-lock.json` — Next.js settings and scripts/dependencies.
