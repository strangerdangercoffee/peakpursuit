import { adminRoute, idParam, jsonBody } from "@/lib/auth";
import { getDeparture, updateDeparture } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export const GET = adminRoute(async (_req: Request, { params }: Ctx) => getDeparture(idParam((await params).id)));

// Edit details. Changes that affect the team are sent to them unless { notify: false }.
export const PATCH = adminRoute(async (req: Request, { params }: Ctx) => {
  const body = await jsonBody(req);
  return updateDeparture(idParam((await params).id), body, body.notify !== false);
});
