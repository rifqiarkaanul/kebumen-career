import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminApi, recordAuditEvent } from "@/lib/admin-auth";
import { createServerAdminSupabaseClient } from "@/lib/supabase";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const workflowKey = typeof body?.workflowKey === "string" ? body.workflowKey.trim() : "";
  if (!workflowKey) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "workflowKey wajib diisi." } },
      { status: 400 }
    );
  }

  const ghToken = process.env.GITHUB_DISPATCH_TOKEN;
  const repoSlug = process.env.GITHUB_REPOSITORY || "rifqiarkaanul/kebumen-career";
  if (!ghToken) {
    return NextResponse.json(
      {
        error: {
          code: "UNSUPPORTED_ACTION",
          message:
            "GITHUB_DISPATCH_TOKEN belum dikonfigurasi di server. Trigger manual tidak dapat dijalankan (tidak disimulasikan).",
        },
      },
      { status: 501 }
    );
  }

  const supabase = createServerAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: { code: "CONFIG_MISSING", message: "Supabase belum terkonfigurasi." } },
      { status: 503 }
    );
  }

  const { data: wf, error: wfErr } = await supabase
    .from("automation_workflows")
    .select("*")
    .eq("workflow_key", workflowKey)
    .single();

  if (wfErr || !wf || !wf.supports_dispatch) {
    return NextResponse.json(
      { error: { code: "UNSUPPORTED_ACTION", message: "Workflow tidak mendukung manual dispatch." } },
      { status: 400 }
    );
  }

  const correlationId = crypto.randomUUID();
  const ghRes = await fetch(
    `https://api.github.com/repos/${repoSlug}/actions/workflows/${encodeURIComponent(
      wf.github_workflow_file
    )}/dispatches`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ref: "main" }),
    }
  );

  if (!ghRes.ok) {
    return NextResponse.json(
      {
        error: {
          code: "DISPATCH_FAILED",
          message: `GitHub Actions dispatch gagal (HTTP ${ghRes.status}).`,
        },
      },
      { status: 502 }
    );
  }

  const { data: runRow } = await supabase
    .from("automation_runs")
    .insert({
      workflow_id: workflowKey,
      workflow_key: workflowKey,
      correlation_id: correlationId,
      trigger_source: "dashboard_manual",
      status: "queued",
      current_step: "awaiting_runner",
      last_heartbeat_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  await recordAuditEvent({
    actor: auth.session.userId,
    action: "automation.dispatch",
    targetId: runRow?.id ?? workflowKey,
    redactedChange: { workflowKey, githubWorkflowFile: wf.github_workflow_file },
    correlationId,
  });

  return NextResponse.json({
    ok: true,
    runId: runRow?.id ?? null,
    correlationId,
    status: "queued",
  });
}
