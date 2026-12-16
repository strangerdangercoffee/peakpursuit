import { adminRoute, idParam, jsonBody } from "@/lib/auth";
import { removeAssignment, setPosition, setResponse } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; assignmentId: string }> };

// { position } changes someone's role on the trek; { response } records a reply by hand.
export const PATCH = adminRoute(async (req: Request, { params }: Ctx) => {
  const body = await jsonBody(req);
  const id = idParam((await params).id);
  const aid = idParam((await params).assignmentId);
  if (body.response !== undefined) {
    await setResponse(id, aid, body);
    return { ok: true };
  }
  return { report: await setPosition(id, aid, body, body.notify !== false) };
});

// Take someone off the trek (?notify=0 to skip the WhatsApp message).
export const DELETE = adminRoute(async (req: Request, { params }: Ctx) => {
  const notify = new URL(req.url).searchParams.get("notify") !== "0";
  return { report: await removeAssignment(idParam((await params).id), idParam((await params).assignmentId), notify) };
});
