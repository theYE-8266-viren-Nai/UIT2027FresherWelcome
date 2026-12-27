import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isCandidateId } from "@/lib/candidates";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const queenCandidateId = body.queenCandidateId;
  const princessCandidateId = body.princessCandidateId;
  const fingerprint = body.fingerprint;
  if (!isCandidateId(queenCandidateId) || !isCandidateId(princessCandidateId)) return NextResponse.json({ error: "Choose a valid nominee for each title." }, { status: 400 });
  if (queenCandidateId === princessCandidateId) return NextResponse.json({ error: "Your Queen and Princess choices must be different." }, { status: 400 });
  if (typeof fingerprint !== "string" || fingerprint.length < 10 || fingerprint.length > 200) return NextResponse.json({ error: "Could not verify this browser. Refresh the page and try again." }, { status: 400 });
  try {
    const state = await prisma.votingState.findUnique({ where: { id: 1 } });
    if (!state?.isOpen) return NextResponse.json({ error: "Voting is closed." }, { status: 403 });
    await prisma.ballot.create({ data: { fingerprint, queenCandidateId, princessCandidateId } });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "A ballot has already been recorded from this browser." }, { status: 409 });
    return NextResponse.json({ error: "Voting service is temporarily unavailable." }, { status: 503 });
  }
}
