import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { payoutsCsv } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// CSV of approved payouts waiting to be wired.
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  return new NextResponse(await payoutsCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="partner-payouts-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
