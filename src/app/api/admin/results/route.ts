import { type NextRequest, NextResponse } from "next/server";
import { denyAdminApi } from "@/lib/admin-auth";
import { readVotingResults } from "@/lib/voting-results";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const denied = await denyAdminApi(request);
  if (denied) return denied;
  try {
    return NextResponse.json(await readVotingResults(), { headers });
  } catch { return NextResponse.json({ error: "Could not load results. Check database setup." }, { status: 503, headers }); }
}
