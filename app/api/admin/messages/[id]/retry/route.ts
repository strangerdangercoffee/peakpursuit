import { adminRoute, idParam } from "@/lib/auth";
import { retryMessage } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = adminRoute(async (_req: Request, { params }: { params: { id: string } }) => ({
  report: await retryMessage(idParam(params.id)),
}));
