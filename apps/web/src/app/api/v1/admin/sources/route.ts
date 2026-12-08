import { NextResponse } from "next/server";
import { requireAdminApi, recordAuditEvent } from "@/lib/admin-auth";
import { createServerAdminSupabaseClient } from "@/lib/supabase";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const supabase = createServerAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: { code: "CONFIG_MISSING", message: "Supabase belum terkonfigurasi." } },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from("job_sources")
    .select("*")
    .order("code", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: { code: "DB_ERROR", message: error.message } },
      { status: 500 }
    );
  }
  return NextResponse.json({ sources: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const enabled = body?.enabled;
  if (!id || typeof enabled !== "boolean") {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "id dan enabled wajib diisi." } },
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

  const { data: src } = await supabase
    .from("job_sources")
    .select("permission_status")
    .eq("id", id)
    .single();

  if (enabled && src?.permission_status !== "approved") {
    return NextResponse.json(
      {
        error: {
          code: "FORBIDDEN",
          message: "Hanya sumber berstatus permission approved yang boleh diaktifkan.",
        },
      },
      { status: 400 }
    );
  }

  const { error } = await supabase.from("job_sources").update({ enabled }).eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: { code: "DB_ERROR", message: error.message } },
      { status: 500 }
    );
  }

  await recordAuditEvent({
    actor: auth.session.userId,
    action: enabled ? "source.enable" : "source.disable",
    targetId: id,
    redactedChange: { enabled },
  });

  return NextResponse.json({ ok: true, id, enabled });
}
