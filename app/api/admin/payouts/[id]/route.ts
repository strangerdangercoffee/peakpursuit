import { adminRoute, idParam, jsonBody } from "@/lib/auth";
import { updatePayout } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// { action: "approve" | "reopen" | "sent", reference?: string }
export const POST = adminRoute(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  await updatePayout(idParam((await params).id), await jsonBody(req));
});
