import { NextResponse } from "next/server";
import { handleWhatsappWebhook } from "@/lib/ops/service";
import { validSignature, whatsappConfig } from "@/lib/whatsapp/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Meta → us: delivery receipts and replies from guides (incl. the confirm/decline buttons).
// Configure in the Meta app: Callback URL https://<site>/api/whatsapp/webhook, verify token
// = WHATSAPP_VERIFY_TOKEN, and subscribe the WhatsApp Business Account to "messages".

// One-time subscription handshake.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const { verifyToken } = whatsappConfig();
  if (verifyToken && q.get("hub.mode") === "subscribe" && q.get("hub.verify_token") === verifyToken) {
    return new Response(q.get("hub.challenge") ?? "", { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new Response("Forbidden", { status: 403 });
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!whatsappConfig().appSecret) return NextResponse.json({ error: "WHATSAPP_APP_SECRET not configured" }, { status: 503 });
  if (!validSignature(raw, req.headers.get("x-hub-signature-256"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  try {
    await handleWhatsappWebhook(JSON.parse(raw));
  } catch (err) {
    // A non-2xx makes Meta retry, which is what we want if the database hiccupped.
    console.error("whatsapp webhook: failed to process", err);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
