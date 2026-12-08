import { NextResponse } from "next/server";
import { detectEffectiveRunStatus, type WorkflowExecutionStatus } from "@kebumen-career/domain";
import { requireAdminApi } from "@/lib/admin-auth";
import { createServerAdminSupabaseClient } from "@/lib/supabase";

export async function GET(
  _request: Request,
  context: { params: Promise<{ runId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { runId } = await context.params;
  const supabase = createServerAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: { code: "CONFIG_MISSING", message: "Supabase belum terkonfigurasi." } },
      { status: 503 }
    );
  }

  const [runRes, stepsRes, eventsRes] = await Promise.all([
    supabase.from("automation_runs").select("*").eq("id", runId).single(),
    supabase
      .from("automation_run_steps")
      .select("*")
      .eq("run_id", runId)
      .order("step_order", { ascending: true }),
    supabase
      .from("automation_events")
      .select("*")
      .eq("run_id", runId)
      .order("occurred_at", { ascending: false })
      .limit(100),
  ]);

  if (runRes.error || !runRes.data) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Execution run tidak ditemukan." } },
      { status: 404 }
    );
  }

  const check = detectEffectiveRunStatus({
    status: (runRes.data.status || "unknown_stale") as WorkflowExecutionStatus,
    startedAt: runRes.data.started_at,
    lastHeartbeatAt: runRes.data.last_heartbeat_at,
  });

  return NextResponse.json({
    run: {
      ...runRes.data,
      effectiveStatus: check.effectiveStatus,
      isStale: check.isStale,
      staleReason: check.staleReason ?? null,
    },
    steps: stepsRes.data ?? [],
    events: eventsRes.data ?? [],
    generatedAt: new Date().toISOString(),
  });
}
