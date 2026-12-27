import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { candidates, kingAndPrinceNominees, type Nominee } from "@/lib/candidates";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const queenTotals = prisma.ballot.groupBy({ by: ["queenCandidateId"], _count: { _all: true } });
    const princessTotals = prisma.ballot.groupBy({ by: ["princessCandidateId"], _count: { _all: true } });
    const kingTotals = prisma.ballot.groupBy({
      by: ["kingCandidateId"], _count: { _all: true }, where: { kingCandidateId: { not: null } },
    });
    const princeTotals = prisma.ballot.groupBy({
      by: ["princeCandidateId"], _count: { _all: true }, where: { princeCandidateId: { not: null } },
    });
    const [state, ballots, queens, princesses, kings, princes] = await prisma.$transaction([
      prisma.votingState.findUnique({ where: { id: 1 } }),
      prisma.ballot.count(),
      queenTotals,
      princessTotals,
      kingTotals,
      princeTotals,
    ], { isolationLevel: "RepeatableRead" });
    return NextResponse.json({
      isOpen: state?.isOpen ?? false,
      ballots,
      queen: withTotals(candidates, queens.map((row) => [row.queenCandidateId, row._count._all])),
      princess: withTotals(candidates, princesses.map((row) => [row.princessCandidateId, row._count._all])),
      king: withTotals(kingAndPrinceNominees, kings.map((row) => [row.kingCandidateId, row._count._all])),
      prince: withTotals(kingAndPrinceNominees, princes.map((row) => [row.princeCandidateId, row._count._all])),
    });
  } catch { return NextResponse.json({ error: "Could not load results. Check database setup." }, { status: 503 }); }
}

function withTotals(nominees: readonly Nominee[], entries: [string | null, number][]) {
  const totals = new Map(entries);
  return nominees
    .map((nominee) => ({ ...nominee, votes: totals.get(nominee.id) ?? 0 }))
    .sort((a, b) => b.votes - a.votes);
}
