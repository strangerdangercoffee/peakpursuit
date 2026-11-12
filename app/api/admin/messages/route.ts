import { adminRoute } from "@/lib/auth";
import { listMessages } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = adminRoute(async (req: Request) => {
  const q = new URL(req.url).searchParams;
  const departureId = Number(q.get("departureId")) || undefined;
  return { messages: await listMessages({ departureId, status: q.get("status") || undefined, limit: 300 }) };
});
