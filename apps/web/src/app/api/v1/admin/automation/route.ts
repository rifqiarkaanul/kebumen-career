import { NextResponse } from "next/server";
import { detectEffectiveRunStatus, type WorkflowExecutionStatus } from "@kebumen-career/domain";
import { requireAdminApi } from "@/lib/admin-auth";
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

  const [workflowsRes, runsRes] = await Promise.all([
    supabase
      .from("automation_workflows")
      .select("*")
      .order("workflow_key", { ascending: true }),
    supabase
      .from("automation_runs")
      .select("*")
      .order("started_at", { ascending: false })
      .limit(40),
  ]);

  const staleTimeoutByKey = new Map<string, number>();
  for (const wf of workflowsRes.data ?? []) {
    staleTimeoutByKey.set(wf.workflow_key, wf.stale_timeout_minutes ?? 10);
  }

  const runs = (runsRes.data ?? []).map((r) => {
    const key = r.workflow_key || r.workflow_id;
    const check = detectEffectiveRunStatus({
      status: (r.status || "unknown_stale") as WorkflowExecutionStatus,
      startedAt: r.started_at,
      lastHeartbeatAt: r.last_heartbeat_at,
      staleTimeoutMinutes: staleTimeoutByKey.get(key) ?? 10,
    });
    return {
      ...r,
      effectiveStatus: check.effectiveStatus,
      isStale: check.isStale,
      staleReason: check.staleReason ?? null,
    };
  });

  return NextResponse.json({
    workflows: workflowsRes.data ?? [],
    runs,
    dispatchConfigured: Boolean(process.env.GITHUB_DISPATCH_TOKEN),
    generatedAt: new Date().toISOString(),
  });
}
