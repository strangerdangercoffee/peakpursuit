import { NextResponse } from "next/server";
import { adminConfigured, checkPassword, clearSession, isAdmin, jsonBody, sessionCookie } from "@/lib/auth";
import { whatsappConfig } from "@/lib/whatsapp/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await isAdmin();
  return NextResponse.json({ admin, configured: adminConfigured(), whatsappLive: admin ? whatsappConfig().live : null });
}

// Sign in.
export async function POST(req: Request) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Set ADMIN_PASSWORD (8+ characters) in .env.local, then restart the server." }, { status: 503 });
  }
  const { password } = await jsonBody(req);
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return NextResponse.json({ error: "Incorrect password. Please try again." }, { status: 401 });
  }
  return sessionCookie(NextResponse.json({ admin: true }));
}

// Sign out.
export async function DELETE() {
  return clearSession(NextResponse.json({ admin: false }));
}
