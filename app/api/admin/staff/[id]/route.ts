import { adminRoute, idParam, jsonBody } from "@/lib/auth";
import { updateStaff } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PATCH = adminRoute(async (req: Request, { params }: { params: { id: string } }) => {
  await updateStaff(idParam(params.id), await jsonBody(req));
});
