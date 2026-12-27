# UIT Fresher Welcome 2027 · Royalty Voting

Voters choose one nominee each for Queen, Princess, King, and Prince. Queen and Princess share ten nominees, and King and Prince share eleven. Each pair must contain different nominees. One combined ballot is recorded per browser fingerprint. Admins sign in through the app.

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
5. Set `ADMIN_SESSION_SECRET` to a private 32-byte random secret (64 hex characters). Generate one locally with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Visit `/admin` and sign in with the admin environment credentials to open voting and view the separate tallies.

## Ballot behavior

- Each new ballot stores all four choices in one database row. Earlier Queen and Princess ballots still count toward those two titles.
- The API validates all four nominee IDs and rejects matching choices within either pair or submissions while voting is closed.
- A unique fingerprint constraint blocks a second ballot from the same browser fingerprint. Browser fingerprints provide duplicate protection but do not establish student eligibility.
- Admin results contain the submitted ballot count and independent totals for each title. Admin credentials must be configured before using `/admin`.

## Candidate images

The candidate collages in `public/candidates/` come from the [nominee spreadsheet](https://docs.google.com/spreadsheets/d/1iFbxufXljrqpgvbkNVkBVbVqvsHPklD1mVpg6i5whTU/edit?gid=0#gid=0). Each asset was matched to the name on its photo’s row. The public ballot displays the full collage. Replace a file at the same path to update that nominee’s photo.

## Deployment

Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `DIRECT_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in Vercel. For Neon, use the pooled URL for `DATABASE_URL` and the direct URL for `DIRECT_URL`. On an existing shared database, apply [the targeted King and Prince SQL upgrade](prisma/sql/add-king-prince-votes.sql) to the existing `uit_fresher_ballots` table using the direct connection. Keep admin credentials, the session secret, and the database password private. Supabase SSR refreshes cookie sessions when configured, and Prisma connects to the database selected by `DATABASE_URL`.

After creating the voting tables, apply [the targeted security SQL upgrade](prisma/sql/add-voting-security.sql) using the direct connection. This sets up admin session revocation and sign-in throttling.
