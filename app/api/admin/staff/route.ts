import { adminRoute, jsonBody } from "@/lib/auth";
import { createStaff, listStaff } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = adminRoute(async () => ({ staff: await listStaff() }));

export const POST = adminRoute(async (req: Request) => ({ id: await createStaff(await jsonBody(req)) }));
