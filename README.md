# UIT Fresher Welcome 2027 · Queen & Princess

The first site slice lets a voter choose one Queen and one Princess nominee from the same ten candidates. The two choices must be different. One combined ballot is recorded per browser fingerprint. Admin results and the voting open/close switch are protected by HTTP Basic Authentication.

## Run locally

Requirements: Node.js 20.9 or later and the hosted Supabase project.

1. `.env.local` contains the Supabase URL and publishable key. Fill in `DATABASE_URL`, `DIRECT_URL`, and a strong `ADMIN_PASSWORD` locally. Get the database password from [Supabase database settings](https://supabase.com/dashboard/project/ohsfygbgslgnhjqhqdyq/database/settings); do not paste it into chat. Use the transaction pooler host and port 6543 for Vercel runtime in `DATABASE_URL` with `pgbouncer=true&connection_limit=1&sslmode=require`. Use the session pooler host and port 5432 in `DIRECT_URL` for Prisma schema operations. URL-encode special characters in the password.
2. Install packages with `npm install`.
3. Create the database tables and initial closed voting state after the hosted project has been inspected:

   ```sh
   npx prisma db push
   npm run db:seed
   ```

4. Start the app with `npm run dev`, then open http://localhost:3000.
5. Visit `/admin` and sign in with the admin environment credentials to open voting and view the separate tallies.

## Ballot behavior

- Each submission stores one Queen nominee and one different Princess nominee in one database row.
- The API validates both candidate IDs, rejects matching choices, and rejects submissions while voting is closed.
- A unique fingerprint constraint blocks a second ballot from the same browser fingerprint. Browser fingerprints are a deterrent, not identity verification; a voter can evade this by changing browsers or resetting browser data.
- Admin results contain the submitted ballot count and independent totals for each title. Admin credentials must be configured before using `/admin`.

## Candidate images

The provided candidate collages are stored in `public/candidates/` in the same order as the nominee list. Each displayed image uses a cropped portrait view of the collage. Replace a file at the same path to update that nominee’s photo.

## Deployment

Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `DIRECT_URL`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD` in Vercel. Use the transaction pooler URL for the Vercel runtime and the session pooler URL for `DIRECT_URL`. Run schema setup only after reviewing the hosted project’s current tables. Keep admin credentials and the database password private. The app’s Supabase SSR helpers refresh cookie sessions when present; voting persistence uses Prisma over the Supabase Postgres connection.
