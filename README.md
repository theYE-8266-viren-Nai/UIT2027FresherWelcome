# UIT Fresher Welcome 2027 · Royalty Voting

Voters choose one King nominee from the eleven candidates and one Queen nominee from the ten candidates. One combined ballot is recorded per browser fingerprint. Admins sign in through the app.

## Run locally

Requirements: Node.js 20.9 or later and the hosted Supabase project.

1. `.env.local` contains the Supabase URL and publishable key. Fill in `DATABASE_URL`, `DIRECT_URL`, and a strong `ADMIN_PASSWORD` locally. Get the database password from [Supabase database settings](https://supabase.com/dashboard/project/ohsfygbgslgnhjqhqdyq/database/settings); do not paste it into chat. Use the transaction pooler host and port 6543 for Vercel runtime in `DATABASE_URL` with `pgbouncer=true&connection_limit=1&sslmode=require`. Use the session pooler host and port 5432 in `DIRECT_URL` for Prisma schema operations. URL-encode special characters in the password.
2. Install packages with `npm install`.
3. On an empty database dedicated to this app, create the tables and initial closed voting state:

   ```sh
   npx prisma db push
   npm run db:seed
   ```

4. Start the app with `npm run dev`, then open http://localhost:3000.
5. Set `ADMIN_SESSION_SECRET` to a private 32-byte random secret (64 hex characters). Generate one locally with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Generate `ADMIN_PANEL_PATH` with `node -p "'uit-office-' + require('node:crypto').randomBytes(12).toString('hex')"` and put it in your environment file. Open the configured path on your app and sign in with the admin credentials.

## Ballot behavior

- Each new ballot stores the King and Queen choices in one database row. Existing ballots still contribute any recorded King and Queen votes.
- The API checks each nominee ID against its title’s roster and rejects submissions while voting is closed.
- A unique fingerprint constraint blocks a second ballot from the same browser fingerprint. Browser fingerprints provide duplicate protection but do not establish student eligibility.
- Admin results contain the submitted ballot count and independent totals for each title. The private dashboard path still requires a valid admin session.

## Candidate images

The candidate collages in `public/candidates/` come from the [nominee spreadsheet](https://docs.google.com/spreadsheets/d/1iFbxufXljrqpgvbkNVkBVbVqvsHPklD1mVpg6i5whTU/edit?gid=0#gid=0). Each asset was matched to the name on its photo’s row. The public ballot displays the full collage. Replace a file at the same path to update that nominee’s photo.

## Deployment

Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `DIRECT_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and `ADMIN_PANEL_PATH` in Vercel. For Neon, use the pooled URL for `DATABASE_URL` and the direct URL for `DIRECT_URL`. For an existing voting database, apply [the King and Queen ballot SQL upgrade](prisma/sql/enable-king-queen-ballots.sql) using the direct connection before deploying. The upgrade preserves historical ballots. Keep admin credentials, the session secret, and the database password private.

After creating the voting tables, apply [the targeted security SQL upgrade](prisma/sql/add-voting-security.sql) using the direct connection. This sets up admin session revocation and sign-in throttling.
