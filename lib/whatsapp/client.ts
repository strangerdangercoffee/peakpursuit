// Server-only WhatsApp Cloud API client (Meta Graph API).
//
// Without WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID the app runs in "simulated" mode:
// messages are written to the log exactly as they would be sent, but nothing leaves.
import { createHmac, timingSafeEqual } from "node:crypto";
import { TEMPLATES, type TemplateDef } from "./templates";

export function whatsappConfig() {
  const token = process.env.WHATSAPP_TOKEN?.trim() || "";
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || "";
  return {
    token,
    phoneNumberId,
    businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim() || "",
    appSecret: process.env.WHATSAPP_APP_SECRET?.trim() || "",
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN?.trim() || "",
    apiVersion: process.env.WHATSAPP_API_VERSION?.trim() || "v26.0",
    // Meta's template language list has no Nepali code. Hindi ("hi") is the closest
    // supported tag that shares the Devanagari script; override if Meta accepts another.
    templateLanguage: process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "hi",
    live: Boolean(token && phoneNumberId),
  };
}

const graph = (path: string) => `https://graph.facebook.com/${whatsappConfig().apiVersion}/${path}`;

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const { token } = whatsappConfig();
  const res = await fetch(graph(path), {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string; error_user_msg?: string; code?: number } } & T;
  if (!res.ok || json.error) {
    const e = json.error;
    throw new Error(e?.error_user_msg || e?.message || `WhatsApp API error ${res.status}`);
  }
  return json;
}

export type SendResult = { status: "sent"; waMessageId: string } | { status: "simulated" };

/**
 * Sends an approved template. `buttonPayloads` are returned to our webhook when the
 * recipient taps the matching quick-reply button.
 */
export async function sendTemplate(opts: {
  to: string;
  template: TemplateDef;
  params: string[];
  buttonPayloads?: string[];
}): Promise<SendResult> {
  const cfg = whatsappConfig();
  if (!cfg.live) return { status: "simulated" };

  const components: unknown[] = [
    { type: "body", parameters: opts.params.map((text) => ({ type: "text", text })) },
  ];
  (opts.buttonPayloads ?? []).forEach((payload, i) =>
    components.push({ type: "button", sub_type: "quick_reply", index: String(i), parameters: [{ type: "payload", payload }] }),
  );

  const out = await call<{ messages?: { id: string }[] }>("POST", `${cfg.phoneNumberId}/messages`, {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: opts.to,
    type: "template",
    template: { name: opts.template.name, language: { code: cfg.templateLanguage }, components },
  });
  const id = out.messages?.[0]?.id;
  if (!id) throw new Error("WhatsApp accepted the request but returned no message id");
  return { status: "sent", waMessageId: id };
}

// ── Template management (Settings → WhatsApp) ─────────────────────────────

export interface RemoteTemplate {
  name: string;
  status: string;
  language: string;
  rejected_reason?: string;
}

export async function listRemoteTemplates(): Promise<RemoteTemplate[]> {
  const cfg = whatsappConfig();
  if (!cfg.token || !cfg.businessAccountId) return [];
  const names = new Set(Object.values(TEMPLATES).map((t) => t.name));
  const out = await call<{ data: RemoteTemplate[] }>(
    "GET",
    `${cfg.businessAccountId}/message_templates?fields=name,status,language,rejected_reason&limit=200`,
  );
  return out.data.filter((t) => names.has(t.name));
}

/** Submits one template for Meta review. */
export async function submitTemplate(t: TemplateDef): Promise<{ id: string; status: string }> {
  const cfg = whatsappConfig();
  const components: unknown[] = [{ type: "BODY", text: t.ne, example: { body_text: [t.example] } }];
  if (t.buttons) {
    components.push({ type: "BUTTONS", buttons: t.buttons.ne.map((text) => ({ type: "QUICK_REPLY", text })) });
  }
  return call("POST", `${cfg.businessAccountId}/message_templates`, {
    name: t.name,
    language: cfg.templateLanguage,
    category: "UTILITY",
    components,
  });
}

// ── Webhook helpers ───────────────────────────────────────────────────────

/** Checks Meta's X-Hub-Signature-256 header against the raw request body. */
export function validSignature(rawBody: string, header: string | null): boolean {
  const { appSecret } = whatsappConfig();
  if (!appSecret || !header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", appSecret).update(rawBody, "utf8").digest();
  const given = Buffer.from(header.slice(7), "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
