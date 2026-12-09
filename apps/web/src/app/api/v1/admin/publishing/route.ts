import { NextResponse } from "next/server";
import {
  buildInstagramPublishPlan,
  buildSlotIdempotencyKey,
  buildUpcomingSlots,
  canTransitionPublishingState,
  getWibDateAndMinutes,
  type PublishingQueueState,
  type PublishingSlotKey,
} from "@kebumen-career/domain";
import { requireAdminApi, recordAuditEvent } from "@/lib/admin-auth";
import { createServerAdminSupabaseClient } from "@/lib/supabase";

interface PreviewQueueRow {
  id: string;
  platform: "instagram";
  account_key: string;
  local_date: string;
  slot_key: PublishingSlotKey;
  idempotency_key: string;
  state: PublishingQueueState;
  planned_at: string;
  attempts: number;
  last_error_code: string | null;
  provider_container_id: string | null;
  asset_manifest: Array<{ slideNumber: number; url: string; mime: string }>;
  created_at: string;
}

function buildPreviewQueue(): PreviewQueueRow[] {
  const slots = buildUpcomingSlots({ days: 2 });
  const nowIso = new Date().toISOString();
  return [
    {
      id: "preview-queue-1",
      platform: "instagram",
      account_key: "primary",
      local_date: slots[0].localDate,
      slot_key: slots[0].slotKey,
      idempotency_key: slots[0].idempotencyKey,
      state: "ready",
      planned_at: slots[0].plannedAtIso,
      attempts: 0,
      last_error_code: null,
      provider_container_id: null,
      asset_manifest: [
        { slideNumber: 1, url: "https://storage.supabase.placeholder/posters/drafts/sample/slide-01.jpg", mime: "image/jpeg" },
        { slideNumber: 2, url: "https://storage.supabase.placeholder/posters/drafts/sample/slide-02.jpg", mime: "image/jpeg" },
        { slideNumber: 3, url: "https://storage.supabase.placeholder/posters/drafts/sample/slide-03.jpg", mime: "image/jpeg" },
      ],
      created_at: nowIso,
    },
    {
      id: "preview-queue-2",
      platform: "instagram",
      account_key: "primary",
      local_date: slots[1].localDate,
      slot_key: slots[1].slotKey,
      idempotency_key: slots[1].idempotencyKey,
      state: "scheduled",
      planned_at: slots[1].plannedAtIso,
      attempts: 0,
      last_error_code: null,
      provider_container_id: null,
      asset_manifest: [
        { slideNumber: 1, url: "https://storage.supabase.placeholder/posters/drafts/sample/single-01.jpg", mime: "image/jpeg" },
      ],
      created_at: nowIso,
    },
  ];
}

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const publishingEnabled = process.env.PUBLISHING_ENABLED === "true";
  const wibNow = getWibDateAndMinutes();
  const upcomingSlots = buildUpcomingSlots({ days: 3 });
  const supabase = createServerAdminSupabaseClient();

  if (!supabase) {
    return NextResponse.json({
      mode: "preview",
      publishingEnabled,
      wibNow,
      upcomingSlots,
      queue: buildPreviewQueue(),
      history: [],
    });
  }

  const [{ data: queueRows, error: qErr }, { data: historyRows }] = await Promise.all([
    supabase
      .from("publishing_queue")
      .select(
        "id, platform, account_key, local_date, slot_key, idempotency_key, state, planned_at, attempts, last_error_code, provider_container_id, asset_manifest, created_at"
      )
      .order("planned_at", { ascending: false })
      .limit(20),
    supabase
      .from("publication_history")
      .select("id, platform, provider_media_id, permalink, published_at, status, created_at")
      .order("created_at", { ascending: false })
      .limit(15),
  ]);

  if (qErr) {
    return NextResponse.json(
      { error: { code: "DB_ERROR", message: qErr.message } },
      { status: 500 }
    );
  }

  return NextResponse.json({
    mode: "live",
    publishingEnabled,
    wibNow,
    upcomingSlots,
    queue: queueRows ?? [],
    history: historyRows ?? [],
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const action = typeof body?.action === "string" ? body.action : "";

  // 1. Dry-run Meta API payload inspection (always safe, zero live network calls)
  if (action === "dry_run_plan") {
    const imageUrls: string[] = Array.isArray(body?.imageUrls)
      ? body.imageUrls.filter((u: unknown): u is string => typeof u === "string")
      : ["https://storage.supabase.placeholder/posters/drafts/sample/slide-01.jpg"];
    const caption =
      typeof body?.caption === "string" && body.caption.trim().length > 0
        ? body.caption.trim()
        : "Lowongan kerja di Kebumen\n\nPratinjau payload dry-run Kebumen Career.\n#KebumenCareer #LokerKebumen";

    try {
      const plan = buildInstagramPublishPlan({
        caption,
        imageUrls,
        graphHost: process.env.IG_GRAPH_HOST || "https://graph.instagram.com/v22.0",
      });
      return NextResponse.json({
        ok: true,
        publishingEnabled: process.env.PUBLISHING_ENABLED === "true",
        plan,
      });
    } catch (err) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: err instanceof Error ? err.message : "Payload tidak valid." } },
        { status: 400 }
      );
    }
  }

  const supabase = createServerAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: {
          code: "PREVIEW_MODE",
          message: "Mode Preview aktif (Supabase belum terkonfigurasi). Gunakan Simulasi Payload Dry-Run untuk menguji alur Meta API.",
        },
      },
      { status: 503 }
    );
  }

  // 2. Schedule a unique slot (idempotent per platform/account/date/slot)
  if (action === "schedule_slot") {
    const localDate = typeof body?.localDate === "string" ? body.localDate.trim() : "";
    const slotKey: PublishingSlotKey = body?.slotKey === "evening" ? "evening" : "morning";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(localDate)) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Format tanggal lokal (YYYY-MM-DD) tidak valid." } },
        { status: 400 }
      );
    }

    const idempotencyKey = buildSlotIdempotencyKey({ localDate, slotKey });
    const targetHour = slotKey === "morning" ? "07:00:00" : "17:00:00";
    const plannedAt = new Date(`${localDate}T${targetHour}+07:00`).toISOString();

    const { data, error } = await supabase
      .from("publishing_queue")
      .upsert(
        {
          platform: "instagram",
          account_key: "primary",
          local_date: localDate,
          slot_key: slotKey,
          idempotency_key: idempotencyKey,
          state: "scheduled",
          planned_at: plannedAt,
        },
        { onConflict: "idempotency_key", ignoreDuplicates: true }
      )
      .select("id, idempotency_key, state")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: { code: "DB_ERROR", message: error.message } }, { status: 500 });
    }

    await recordAuditEvent({
      actor: auth.session.userId,
      action: "publishing.schedule_slot",
      targetId: data?.id ?? idempotencyKey,
      redactedChange: { localDate, slotKey, idempotencyKey },
    });

    return NextResponse.json({ ok: true, idempotencyKey, queueItem: data });
  }

  // 3. Cancel or reconcile an existing queue item with strict state transition checks
  if (action === "cancel_slot" || action === "reconcile_resolve") {
    const queueId = typeof body?.queueId === "string" ? body.queueId : "";
    const targetState: PublishingQueueState =
      action === "cancel_slot"
        ? "cancelled"
        : body?.resolution === "published"
          ? "published"
          : "failed";

    if (!queueId) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "queueId wajib diisi." } },
        { status: 400 }
      );
    }

    const { data: current, error: fetchErr } = await supabase
      .from("publishing_queue")
      .select("id, state, idempotency_key")
      .eq("id", queueId)
      .single();

    if (fetchErr || !current) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Item antrean tidak ditemukan." } },
        { status: 404 }
      );
    }

    if (!canTransitionPublishingState(current.state as PublishingQueueState, targetState)) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_STATE_TRANSITION",
            message: `Transisi status dari "${current.state}" ke "${targetState}" tidak diizinkan.`,
          },
        },
        { status: 409 }
      );
    }

    const { error: updErr } = await supabase
      .from("publishing_queue")
      .update({ state: targetState })
      .eq("id", queueId);

    if (updErr) {
      return NextResponse.json({ error: { code: "DB_ERROR", message: updErr.message } }, { status: 500 });
    }

    await recordAuditEvent({
      actor: auth.session.userId,
      action: `publishing.${action}`,
      targetId: queueId,
      redactedChange: { from: current.state, to: targetState },
    });

    return NextResponse.json({ ok: true, queueId, state: targetState });
  }

  return NextResponse.json(
    { error: { code: "VALIDATION_ERROR", message: "Aksi publishing tidak dikenali." } },
    { status: 400 }
  );
}
