import { adminRoute, idParam, jsonBody } from "@/lib/auth";
import { HttpError, setDepartureStatus } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// { status: "cancelled" | "scheduled", notify?: boolean } — cancel or reinstate a trek.
export const POST = adminRoute(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const body = await jsonBody(req);
  if (body.status !== "cancelled" && body.status !== "scheduled") throw new HttpError(400, "Unknown status.");
  return { report: await setDepartureStatus(idParam((await params).id), body.status, body.notify !== false) };
});
