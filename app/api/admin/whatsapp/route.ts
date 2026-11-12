import { adminRoute } from "@/lib/auth";
import { HttpError } from "@/lib/ops/service";
import { listRemoteTemplates, submitTemplate, whatsappConfig } from "@/lib/whatsapp/client";
import { TEMPLATES } from "@/lib/whatsapp/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Connection status + each template's text and its approval status at Meta.
export const GET = adminRoute(async () => {
  const cfg = whatsappConfig();
  let remote: Awaited<ReturnType<typeof listRemoteTemplates>> = [];
  let remoteError: string | null = null;
  try {
    remote = await listRemoteTemplates();
  } catch (err) {
    remoteError = err instanceof Error ? err.message : String(err);
  }
  return {
    live: cfg.live,
    apiVersion: cfg.apiVersion,
    templateLanguage: cfg.templateLanguage,
    checks: {
      WHATSAPP_TOKEN: Boolean(cfg.token),
      WHATSAPP_PHONE_NUMBER_ID: Boolean(cfg.phoneNumberId),
      WHATSAPP_BUSINESS_ACCOUNT_ID: Boolean(cfg.businessAccountId),
      WHATSAPP_APP_SECRET: Boolean(cfg.appSecret),
      WHATSAPP_VERIFY_TOKEN: Boolean(cfg.verifyToken),
    },
    remoteError,
    templates: Object.values(TEMPLATES).map((t) => {
      const r = remote.find((x) => x.name === t.name && x.language === cfg.templateLanguage) ?? remote.find((x) => x.name === t.name);
      return { key: t.key, name: t.name, ne: t.ne, en: t.en, slots: t.slots, buttons: t.buttons ?? null, status: r?.status ?? null, rejectedReason: r?.rejected_reason ?? null };
    }),
  };
});

// Submit every template that Meta doesn't already have.
export const POST = adminRoute(async () => {
  const cfg = whatsappConfig();
  if (!cfg.token || !cfg.businessAccountId) {
    throw new HttpError(400, "Add WHATSAPP_TOKEN and WHATSAPP_BUSINESS_ACCOUNT_ID to the environment first.");
  }
  const existing = new Set((await listRemoteTemplates()).map((t) => t.name));
  const results: { name: string; ok: boolean; message: string }[] = [];
  for (const t of Object.values(TEMPLATES)) {
    if (existing.has(t.name)) {
      results.push({ name: t.name, ok: true, message: "Already submitted" });
      continue;
    }
    try {
      const r = await submitTemplate(t);
      results.push({ name: t.name, ok: true, message: `Submitted — ${r.status}` });
    } catch (err) {
      results.push({ name: t.name, ok: false, message: err instanceof Error ? err.message : String(err) });
    }
  }
  return { results };
});
