import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { candidates, isCandidateId, kingAndPrinceNominees } from "@/lib/candidates";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { queenCandidateId, princessCandidateId, kingCandidateId, princeCandidateId, fingerprint } = body as Record<string, unknown>;
  if (!isCandidateId(queenCandidateId, candidates) || !isCandidateId(princessCandidateId, candidates) ||
      !isCandidateId(kingCandidateId, kingAndPrinceNominees) || !isCandidateId(princeCandidateId, kingAndPrinceNominees)) {
    return NextResponse.json({ error: "Choose a valid nominee for all four titles." }, { status: 400 });
  }
  if (queenCandidateId === princessCandidateId) return NextResponse.json({ error: "Your Queen and Princess choices must be different." }, { status: 400 });
  if (kingCandidateId === princeCandidateId) return NextResponse.json({ error: "Your King and Prince choices must be different." }, { status: 400 });
  if (typeof fingerprint !== "string" || fingerprint.length < 10 || fingerprint.length > 200) return NextResponse.json({ error: "Could not verify this browser. Refresh the page and try again." }, { status: 400 });
  try {
    const recorded = await prisma.$transaction(async (tx) => {
      // Hold the state row until the ballot is stored so the admin switch can close voting safely.
      const [state] = await tx.$queryRaw<{ isOpen: boolean }[]>`
        SELECT "isOpen" FROM "uit_fresher_voting_state" WHERE "id" = 1 FOR SHARE
      `;
      if (!state?.isOpen) return false;
      await tx.ballot.create({
        data: { fingerprint, queenCandidateId, princessCandidateId, kingCandidateId, princeCandidateId },
      });
      return true;
    });
    if (!recorded) return NextResponse.json({ error: "Voting is closed." }, { status: 403 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "A ballot has already been recorded from this browser." }, { status: 409 });
    return NextResponse.json({ error: "Voting service is temporarily unavailable." }, { status: 503 });
  }
}
