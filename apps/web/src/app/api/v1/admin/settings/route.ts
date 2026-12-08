import { NextResponse } from "next/server";
import { requireAdminApi, recordAuditEvent } from "@/lib/admin-auth";
import { createServerAdminSupabaseClient } from "@/lib/supabase";

const ALLOWED_KEYS = new Set(["publishing_enabled", "automation_paused"]);

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const key = typeof body?.key === "string" ? body.key : "";
  const value = body?.value;

  if (!ALLOWED_KEYS.has(key) || typeof value !== "boolean") {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Setting key atau nilai boolean tidak valid." } },
      { status: 400 }
    );
  }

  const supabase = createServerAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: { code: "CONFIG_MISSING", message: "Supabase belum terkonfigurasi." } },
      { status: 503 }
    );
  }

  const { error } = await supabase
    .from("platform_settings")
    .upsert(
      {
        key,
        value,
        changed_by: auth.session.userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

  if (error) {
    return NextResponse.json(
      { error: { code: "DB_ERROR", message: "Gagal menyimpan pengaturan." } },
      { status: 500 }
    );
  }

  await recordAuditEvent({
    actor: auth.session.userId,
    action: "settings.update",
    targetId: key,
    redactedChange: { key, value },
  });

  return NextResponse.json({ ok: true, key, value });
}
