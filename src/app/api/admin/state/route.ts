import { type NextRequest, NextResponse } from "next/server";
import { denyAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const denied = await denyAdminApi(request);
  if (denied) return denied;
  let body: { isOpen?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (typeof body?.isOpen !== "boolean") return NextResponse.json({ error: "Voting state must be true or false." }, { status: 400 });
  try {
    const state = await prisma.votingState.upsert({ where: { id: 1 }, create: { id: 1, isOpen: body.isOpen }, update: { isOpen: body.isOpen } });
    return NextResponse.json({ isOpen: state.isOpen });
  } catch { return NextResponse.json({ error: "Could not update voting state." }, { status: 503 }); }
}
