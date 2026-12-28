import { type NextRequest, NextResponse } from "next/server";
import { denyAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const headers = { "Cache-Control": "private, no-store" };

export async function POST(request: NextRequest) {
  const denied = await denyAdminApi(request);
  if (denied) return denied;

  const body = await request.json().catch(() => null);
  if (body?.confirm !== true) {
    return NextResponse.json({ error: "Confirm the reset before deleting ballots." }, { status: 400, headers });
  }

  try {
    await prisma.$transaction(async (tx) => {
      // Serialize the reset with submissions, which take a shared lock on the same row.
      await tx.$queryRaw`SELECT "id" FROM "uit_fresher_voting_state" WHERE "id" = 1 FOR UPDATE`;
      await tx.ballot.deleteMany();
    });
    return new NextResponse(null, { status: 204, headers });
  } catch {
    return NextResponse.json({ error: "Could not reset votes." }, { status: 503, headers });
  }
}
