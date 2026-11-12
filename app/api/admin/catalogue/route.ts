import { adminRoute } from "@/lib/auth";
import { regionGroups } from "@/lib/treks";
import type { CatalogueTrek } from "@/lib/ops/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Slim trek list for the "schedule a trek" form.
export const GET = adminRoute(async () => {
  const treks: CatalogueTrek[] = regionGroups().flatMap((g) => g.treks.map((t) => ({ id: t.id, title: t.title, region: g.info.name, days: t.days })));
  return { treks };
});
