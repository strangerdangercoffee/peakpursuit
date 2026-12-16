import { adminRoute } from "@/lib/auth";
import { listPayouts } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = adminRoute(async () => listPayouts());
