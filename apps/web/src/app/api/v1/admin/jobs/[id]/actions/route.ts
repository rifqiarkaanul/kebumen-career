import { NextResponse } from "next/server";
import { requireAdminApi, recordAuditEvent } from "@/lib/admin-auth";
import { createServerAdminSupabaseClient } from "@/lib/supabase";

const ALLOWED_ACTIONS = new Set(["approve", "reject", "unpublish", "expire"]);

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const action = typeof body?.action === "string" ? body.action : "";
  const reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 300) : "";

  if (!ALLOWED_ACTIONS.has(action)) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Aksi tidak dikenali." } },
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

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (action === "approve") {
    patch.validation_status = "approved";
    patch.publication_status = "published";
    patch.freshness_status = "active";
    patch.published_at = new Date().toISOString();
  } else if (action === "reject") {
    patch.validation_status = "rejected";
    patch.publication_status = "unpublished";
  } else if (action === "unpublish") {
    patch.publication_status = "withdrawn";
  } else if (action === "expire") {
    patch.freshness_status = "expired";
    patch.publication_status = "withdrawn";
  }

  const { error } = await supabase.from("jobs").update(patch).eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: { code: "DB_ERROR", message: error.message } },
      { status: 500 }
    );
  }

  await recordAuditEvent({
    actor: auth.session.userId,
    action: `job.${action}`,
    targetId: id,
    redactedChange: { action, reason: reason || null },
  });

  return NextResponse.json({ ok: true, id, action });
}
