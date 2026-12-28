# Papertrail

A collaborative document editor built with Next.js App Router, TypeScript, Tailwind CSS, Prisma, and PostgreSQL. Documents support TipTap editing, autosave, importing text/Markdown/DOCX files, and owner-managed View/Edit sharing.

> **Demo workspace.** Development offers two sample identities. A production build disables the picker by default. Use synthetic data and a dedicated database when enabling a hosted demo.

## Requirements

- Node.js 22.12 or newer
- npm
- Docker Compose, Prisma's local PostgreSQL server, or another PostgreSQL server

## Run locally

1. Copy the environment template:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Start PostgreSQL using Docker Compose:

   ```powershell
   docker compose up -d
   ```

   If Docker is unavailable, run `npx prisma dev --name papertrail` in a separate terminal and keep it running. Replace `DATABASE_URL` in `.env` with the connection string printed by Prisma. An existing PostgreSQL server also works; set its connection string in `.env`.

   For local development, set `DIRECT_URL` to the same URL as `DATABASE_URL`.

3. Install dependencies, generate the Prisma client, apply migrations, and seed the demo accounts:

   ```powershell
   npm ci
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

4. Start the app:

   ```powershell
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

| Name | Email |
| --- | --- |
| Alice | `alice@test.com` |
| Bob | `bob@test.com` |

Choose an account from the login screen. Demo login has no password; it stores the selected user ID in an HTTP-only cookie. This is for local development only and is not production authentication.

To try sharing, sign in as Alice, create a document, choose **Share**, enter `bob@test.com`, and select **View** or **Edit**. Use the two seeded accounts for this walkthrough. Bob will see the document in **Shared with me**. View access disables editing and is enforced again on the server.

## Features

- Create, rename, delete, and edit documents.
- Import `.txt`, `.md`, and `.docx` files up to 2 MB; imported content is sanitized and editable.
- Autosave waits 700 ms after typing, serializes requests and detects stale edits. A conflict keeps the draft on screen. Copy it before reloading and reconcile manually.
- Share with existing users as View or Edit; only the owner can share or delete.
- Server-enforced owner, View, and Edit access. Signed-in users without a share receive HTTP 403.

## Tests and checks

Run the access-rule and input-validation unit tests:

```powershell
npm test
```

Additional project checks:

```powershell
npm run lint
npm run build
npx tsc --noEmit
```

## Database notes

`npm run db:push` applies the Prisma schema to the configured PostgreSQL database. `npm run db:seed` can be rerun safely; it upserts Alice and Bob. The app does not send email invitations—sharing grants access to an existing account by email.

## Deployment and data safety

Set DATABASE_URL to the pooled PostgreSQL URL and DIRECT_URL to the direct migration URL. Store both in the hosting provider's environment settings. Keep TLS enabled. Give preview deployments their own database. Never connect a sample workspace to private documents.

The Vercel build generates Prisma Client, applies migrations and builds Next.js. It does not seed users. For a disposable hosted demonstration, apply migrations, explicitly run `npm run db:seed` against that database, set `PAPERTRAIL_DEMO=true` and redeploy. Anyone reaching the picker can act as Alice or Bob. Restrict access at the hosting layer. Set the flag to false to disable the picker and reject existing demo cookies. A real identity provider is required for private use.

## Verification

Run `npm run build` before standalone type checking on a clean checkout to generate route types. CI uses PostgreSQL 17, applies migrations, seeds fixtures, checks lint and types, runs Vitest and starts a production server to verify the disabled sign-in page. To include database tests locally use a **disposable migrated database** and set `PAPERTRAIL_DB_TESTS=true` before running `npm test`. Tests insert temporary users and delete them afterwards.

## Editing limits

Imports accept TXT, Markdown and DOCX up to 2 MiB. Converted HTML must fit 500,000 UTF-16 code units. Imports and editor saves use the same HTML allowlist. The editor stores a single current version. There is no offline draft store or automatic merge. Wait for **Saved** before closing the tab.

See [architecture and tradeoffs](ARCHITECTURE.md) for the data model and write path.
