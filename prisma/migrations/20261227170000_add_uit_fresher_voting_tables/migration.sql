CREATE TABLE IF NOT EXISTS "uit_fresher_ballots" (
    "id" TEXT NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "queenCandidateId" TEXT NOT NULL,
    "princessCandidateId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "uit_fresher_ballots_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "uit_fresher_ballots_fingerprint_key"
    ON "uit_fresher_ballots"("fingerprint");
CREATE INDEX IF NOT EXISTS "uit_fresher_ballots_queenCandidateId_idx"
    ON "uit_fresher_ballots"("queenCandidateId");
CREATE INDEX IF NOT EXISTS "uit_fresher_ballots_princessCandidateId_idx"
    ON "uit_fresher_ballots"("princessCandidateId");
CREATE INDEX IF NOT EXISTS "uit_fresher_ballots_createdAt_idx"
    ON "uit_fresher_ballots"("createdAt");

CREATE TABLE IF NOT EXISTS "uit_fresher_voting_state" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "isOpen" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "uit_fresher_voting_state_pkey" PRIMARY KEY ("id")
);
