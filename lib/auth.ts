// Server-only admin sign-in: one shared password (ADMIN_PASSWORD) and a signed,
// http-only session cookie. Enough for a small office team; swap for per-person
// accounts when more people need access.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { HttpError } from "@/lib/ops/service";

const COOKIE = "pp_admin";
const MAX_AGE_S = 60 * 60 * 24 * 14; // two weeks

const password = () => process.env.ADMIN_PASSWORD ?? "";
// Falls back to a key derived from the password, so changing the password signs everyone out.
const secret = () => process.env.ADMIN_SESSION_SECRET || `pp-session:${password()}`;

export const adminConfigured = () => password().length >= 8;

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(given: unknown): boolean {
  if (!adminConfigured() || typeof given !== "string") return false;
  // Compare HMACs so the comparison is constant-time whatever the lengths.
  return safeEqual(sign(`pw:${given}`), sign(`pw:${password()}`));
}

export function sessionCookie(res: NextResponse): NextResponse {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE_S);
  res.cookies.set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_S,
  });
  return res;
}

export function clearSession(res: NextResponse): NextResponse {
  res.cookies.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || !safeEqual(sig, sign(exp))) return false;
  return Number(exp) * 1000 > Date.now();
}

/**
 * Wraps an admin API handler: rejects unauthenticated calls and turns thrown
 * HttpErrors into JSON error responses.
 */
export function adminRoute<A extends unknown[]>(fn: (...args: A) => Promise<unknown>) {
  return async (...args: A): Promise<NextResponse> => {
    if (!(await isAdmin())) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
    try {
      const out = await fn(...args);
      return NextResponse.json(out ?? { ok: true });
    } catch (err) {
      if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
      console.error("admin api error", err);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

/** Parses a JSON body, or {} if there is none. */
export async function jsonBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const v = await req.json();
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Positive integer route param, or a 404. */
export function idParam(v: string): number {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new HttpError(404, "Not found");
  return n;
}
