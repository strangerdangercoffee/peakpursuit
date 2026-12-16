import { adminRoute } from "@/lib/auth";
import { partnerCodes } from "@/lib/referral";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The partner referral codes (from the environment) so the admin portal can show the shareable link.
export const GET = adminRoute(async () => ({ codes: partnerCodes() }));
