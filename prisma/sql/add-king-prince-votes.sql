BEGIN;

ALTER TABLE "uit_fresher_ballots"
  ADD COLUMN IF NOT EXISTS "kingCandidateId" TEXT,
  ADD COLUMN IF NOT EXISTS "princeCandidateId" TEXT;

CREATE INDEX IF NOT EXISTS "uit_fresher_ballots_kingCandidateId_idx"
  ON "uit_fresher_ballots" ("kingCandidateId");
CREATE INDEX IF NOT EXISTS "uit_fresher_ballots_princeCandidateId_idx"
  ON "uit_fresher_ballots" ("princeCandidateId");

COMMIT;
