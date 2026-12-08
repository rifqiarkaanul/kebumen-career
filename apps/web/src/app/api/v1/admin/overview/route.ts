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

  const todayIso = new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString();

  const [
    activeJobsRes,
    discoveredTodayRes,
    quarantinedRes,
    rejectedOrDupRes,
    recentRunsRes,
    scheduledPubRes,
    publishedCountRes,
    criticalErrorsRes,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("validation_status", "approved")
      .eq("publication_status", "published")
      .eq("freshness_status", "active"),
    supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .gte("created_at", todayIso),
    supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("validation_status", "needs_review"),
    supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .in("validation_status", ["rejected", "duplicate"]),
    supabase
      .from("automation_runs")
      .select("id, workflow_key, workflow_id, status, started_at, last_heartbeat_at, finished_at, processed_count, failed_count")
      .order("started_at", { ascending: false })
      .limit(20),
    supabase
      .from("publishing_queue")
      .select("id", { count: "exact", head: true })
      .in("state", ["scheduled", "ready"]),
    supabase
      .from("publication_history")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("automation_events")
      .select("id, workflow_key, severity, message, occurred_at")
      .in("severity", ["error", "critical"])
      .order("occurred_at", { ascending: false })
      .limit(5),
    supabase.from("platform_settings").select("key, value"),
  ]);

  const runs = (recentRunsRes.data ?? []).map((r) => {
    const check = detectEffectiveRunStatus({
      status: (r.status || "unknown_stale") as WorkflowExecutionStatus,
      startedAt: r.started_at,
      lastHeartbeatAt: r.last_heartbeat_at,
    });
    return { ...r, effectiveStatus: check.effectiveStatus, isStale: check.isStale };
  });

  const runningCount = runs.filter((r) => r.effectiveStatus === "running" || r.effectiveStatus === "queued").length;
  const staleCount = runs.filter((r) => r.isStale).length;
  const terminalRuns = runs.filter((r) => ["completed", "partially_completed", "failed"].includes(r.effectiveStatus));
  const successRuns = terminalRuns.filter((r) => r.effectiveStatus === "completed").length;

  const settingsMap = Object.fromEntries(
    (settingsRes.data ?? []).map((s) => [s.key, s.value])
  );

  return NextResponse.json({
    metrics: {
      activeJobs: activeJobsRes.count ?? 0,
      discoveredToday: discoveredTodayRes.count ?? 0,
      quarantinedJobs: quarantinedRes.count ?? 0,
      rejectedOrDuplicateJobs: rejectedOrDupRes.count ?? 0,
      runningWorkflows: runningCount,
      staleWorkflows: staleCount,
      scheduledPosts: scheduledPubRes.count ?? 0,
      publishedPosts: publishedCountRes.count ?? 0,
      automationSuccessNumerator: successRuns,
      automationSuccessDenominator: terminalRuns.length,
    },
    settings: {
      publishingEnabled: Boolean(settingsMap.publishing_enabled === true),
      slotsWib: settingsMap.instagram_slots_wib ?? ["07:00", "17:00"],
    },
    recentRuns: runs.slice(0, 8),
    criticalErrors: criticalErrorsRes.data ?? [],
    generatedAt: new Date().toISOString(),
  });
}
