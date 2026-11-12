import { adminRoute, jsonBody } from "@/lib/auth";
import { createDeparture, listDepartures, type DepartureFilter } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILTERS: DepartureFilter[] = ["upcoming", "past", "cancelled", "all"];

export const GET = adminRoute(async (req: Request) => {
  const f = new URL(req.url).searchParams.get("filter") as DepartureFilter;
  return { departures: await listDepartures(FILTERS.includes(f) ? f : "upcoming") };
});

// Schedule a trek (optionally with its team: { staffIds: [...] }).
export const POST = adminRoute(async (req: Request) => {
  const body = await jsonBody(req);
  return createDeparture(body, body.notify !== false);
});
