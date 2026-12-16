import { adminRoute, idParam, jsonBody } from "@/lib/auth";
import { addAssignments } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// { staffIds: number[], notify?: boolean } — assign guides/porters to the trek.
export const POST = adminRoute(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const body = await jsonBody(req);
  return { report: await addAssignments(idParam((await params).id), body, body.notify !== false) };
});
