import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const state = await prisma.votingState.findUnique({ where: { id: 1 } });
    return NextResponse.json({ isOpen: state?.isOpen ?? false, hasVoted: false });
  } catch { return NextResponse.json({ isOpen: false, hasVoted: false, error: "Voting service is not configured." }, { status: 503 }); }
}
