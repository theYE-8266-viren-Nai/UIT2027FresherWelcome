import { candidates, kingNominees, type Nominee } from "@/lib/candidates";
import { prisma } from "@/lib/prisma";

export async function readVotingResults() {
  const queenTotals = prisma.ballot.groupBy({ by: ["queenCandidateId"], _count: { _all: true } });
  const kingTotals = prisma.ballot.groupBy({
    by: ["kingCandidateId"], _count: { _all: true }, where: { kingCandidateId: { not: null } },
  });
  const [state, ballots, queens, kings] = await prisma.$transaction([
    prisma.votingState.findUnique({ where: { id: 1 } }),
    prisma.ballot.count(),
    queenTotals,
    kingTotals,
  ], { isolationLevel: "RepeatableRead" });

  return {
    isOpen: state?.isOpen ?? false,
    ballots,
    queen: withTotals(candidates, queens.map((row) => [row.queenCandidateId, row._count._all])),
    king: withTotals(kingNominees, kings.map((row) => [row.kingCandidateId, row._count._all])),
  };
}

function withTotals(nominees: readonly Nominee[], entries: [string | null, number][]) {
  const totals = new Map(entries);
  return nominees
    .map((nominee) => ({ ...nominee, votes: totals.get(nominee.id) ?? 0 }))
    .sort((a, b) => b.votes - a.votes);
}
