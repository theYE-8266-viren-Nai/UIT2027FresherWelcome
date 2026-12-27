import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { candidates } from "@/lib/candidates";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const [state, ballots, queens, princesses] = await Promise.all([
      prisma.votingState.findUnique({ where: { id: 1 } }),
      prisma.ballot.count(),
      prisma.ballot.groupBy({ by: ["queenCandidateId"], _count: { _all: true } }),
      prisma.ballot.groupBy({ by: ["princessCandidateId"], _count: { _all: true } }),
    ]);
    return NextResponse.json({ isOpen: state?.isOpen ?? false, ballots, queen: candidates.map((c) => ({ ...c, votes: queens.find((r) => r.queenCandidateId === c.id)?._count._all ?? 0 })).sort((a, b) => b.votes - a.votes), princess: candidates.map((c) => ({ ...c, votes: princesses.find((r) => r.princessCandidateId === c.id)?._count._all ?? 0 })).sort((a, b) => b.votes - a.votes) });
  } catch { return NextResponse.json({ error: "Could not load results. Check database setup." }, { status: 503 }); }
}
