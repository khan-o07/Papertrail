# Papertrail

A collaborative document editor built with Next.js App Router, TypeScript, Tailwind CSS, Prisma, and PostgreSQL. Documents support TipTap editing, autosave, importing text/Markdown/DOCX files, and owner-managed View/Edit sharing.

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

3. Install dependencies, generate the Prisma client, create the schema, and seed the demo accounts:

   ```powershell
   npm ci
   npm run db:generate
   npm run db:push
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

To try sharing, sign in as Alice, create a document, choose **Share**, enter `bob@test.com`, and select **View** or **Edit**. The recipient must already be a seeded/registered user. Bob will see the document in **Shared with me**. View access disables editing and is enforced again on the server.

## Features

- Create, rename, delete, and edit documents.
- Import `.txt`, `.md`, and `.docx` files up to 2 MB; imported content is sanitized and editable.
- Debounced content autosave with a saved status.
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
npx tsc --noEmit
npm run build
```

## Database notes

`npm run db:push` applies the Prisma schema to the configured PostgreSQL database. `npm run db:seed` can be rerun safely; it upserts Alice and Bob. The app does not send email invitations—sharing grants access to an existing account by email.

## Deploy to Vercel with Neon

1. Create a Neon project and database. In Neon, copy both connection strings:
   - Use the **pooled** connection string (hostname includes `-pooler`) as `DATABASE_URL`.
   - Use the **direct** connection string (hostname does not include `-pooler`) as `DIRECT_URL`.
   - Keep `sslmode=require` on both URLs. Do not commit either URL or paste credentials into source files.
2. Push this project to a Git provider supported by Vercel, then import that repository into Vercel as a Next.js project.
3. In **Vercel → Project Settings → Environment Variables**, add `DATABASE_URL` and `DIRECT_URL` for **Production**. For Preview deployments, use a separate Neon branch/database and add its pooled and direct URLs for **Preview**; do not point previews at the production database.
4. Ensure the Vercel Build Command is `npm run vercel-build`. The repository's `vercel.json` sets this command. It runs `prisma migrate deploy`, seeds Alice and Bob, generates the Prisma client, then builds Next.js. The seed uses upserts, so rerunning a deployment does not duplicate those accounts.
5. Deploy from the project root:

   ```powershell
   npx vercel login
   npx vercel link
   npx vercel --prod
   ```

   Or push to the connected Git repository's production branch. Wait for the deployment to finish and copy the Production URL from the Vercel dashboard.
6. Open the live URL, sign in as Alice, create a document, share it with `bob@test.com` as View or Edit, then sign out and verify Bob sees it under **Shared with me** with the selected permissions.

**Demo-only warning:** the account picker is not authentication. Anyone who can reach the public site can select Alice or Bob and access their documents. Use only disposable demo data; add real authentication before storing private documents or using this app as a production service.
