BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE "uit_fresher_ballots"
  ADD COLUMN IF NOT EXISTS "kingCandidateId" TEXT,
  ALTER COLUMN "princessCandidateId" DROP NOT NULL;

CREATE INDEX IF NOT EXISTS "uit_fresher_ballots_kingCandidateId_idx"
  ON "uit_fresher_ballots" ("kingCandidateId");

COMMIT;
