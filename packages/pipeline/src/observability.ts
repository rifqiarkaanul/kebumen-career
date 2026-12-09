import type { SupabaseClient } from "@supabase/supabase-js";

export type StepStatus = "pending" | "running" | "completed" | "failed" | "skipped" | "cancelled";
export type RunFinalStatus = "completed" | "partially_completed" | "failed" | "skipped";
export type EventSeverity = "info" | "warn" | "error" | "critical";

export interface StepDefinition {
  key: string;
  order: number;
  label: string;
}

export interface StepProgress {
  processedCount?: number;
  totalCount?: number;
  successCount?: number;
  failedCount?: number;
  summaryJson?: Record<string, unknown>;
  errorCode?: string;
  errorMessage?: string;
}

export interface RecordedStepState {
  stepKey: string;
  stepOrder: number;
  label: string;
  status: StepStatus;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  processedCount: number;
  totalCount?: number;
  successCount: number;
  failedCount: number;
  summaryJson?: Record<string, unknown>;
  errorCode?: string;
  errorMessage?: string;
}

export interface RecordedEvent {
  eventId: string;
  workflowKey: string;
  stepKey?: string;
  severity: EventSeverity;
  eventType: string;
  message: string;
  errorCode?: string;
  durationMs?: number;
  recordRef?: string;
  occurredAt: string;
}

export interface PipelineReporterOptions {
  supabase: SupabaseClient | null;
  workflowKey: string;
  correlationId: string;
  triggerSource?: string;
  githubRunId?: string;
  githubRunUrl?: string;
  totalSteps: number;
}

export function resolveDiscoveryFinalStatus(params: {
  discovered: number;
  extracted: number;
  approved: number;
  quarantined: number;
  errors: number;
}): { status: RunFinalStatus; outcome: string } {
  if (params.errors > 0) {
    if (params.approved > 0 || params.quarantined > 0 || params.extracted > 0) {
      return { status: "partially_completed", outcome: "partial_success" };
    }
    return { status: "failed", outcome: "failed" };
  }
  if (params.discovered === 0 || (params.extracted === 0 && params.approved === 0 && params.quarantined === 0)) {
    return { status: "skipped", outcome: "no_eligible_items" };
  }
  return { status: "completed", outcome: "success" };
}

export class PipelineObservabilityReporter {
  private readonly supabase: SupabaseClient | null;
  private readonly workflowKey: string;
  private readonly correlationId: string;
  private readonly triggerSource: string;
  private readonly githubRunId?: string;
  private readonly githubRunUrl?: string;
  private readonly totalSteps: number;

  private runId: string | null = null;
  private eventSeq = 0;
  private completedStepCount = 0;
  private failedStepCount = 0;
  private readonly stepStartTimes = new Map<string, number>();

  public readonly steps: RecordedStepState[] = [];
  public readonly events: RecordedEvent[] = [];
  public finalStatus: RunFinalStatus | "running" = "running";

  constructor(options: PipelineReporterOptions) {
    this.supabase = options.supabase;
    this.workflowKey = options.workflowKey;
    this.correlationId = options.correlationId;
    this.triggerSource = options.triggerSource || "cli";
    this.githubRunId = options.githubRunId;
    this.githubRunUrl = options.githubRunUrl;
    this.totalSteps = options.totalSteps;
  }

  getRunId(): string | null {
    return this.runId;
  }

  async startRun(initialStepKey: string): Promise<string | null> {
    const now = new Date().toISOString();
    if (!this.supabase) {
      this.runId = `dryrun-${this.correlationId.slice(0, 8)}`;
      return this.runId;
    }

    try {
      const { data, error } = await this.supabase
        .from("automation_runs")
        .insert({
          workflow_id: this.workflowKey,
          workflow_key: this.workflowKey,
          github_run_id: this.githubRunId ?? null,
          github_run_url: this.githubRunUrl ?? null,
          correlation_id: this.correlationId,
          trigger_source: this.triggerSource,
          status: "running",
          current_step: initialStepKey,
          processed_count: 0,
          total_count: this.totalSteps,
          success_count: 0,
          failed_count: 0,
          last_heartbeat_at: now,
        })
        .select("id")
        .single();

      if (!error && data?.id) {
        this.runId = data.id;
      }
    } catch {
      // Non-fatal: pipeline must continue even if observability write fails
    }
    return this.runId;
  }

  async startStep(step: StepDefinition): Promise<void> {
    const now = new Date().toISOString();
    this.stepStartTimes.set(step.key, Date.now());

    const existing = this.steps.find((s) => s.stepKey === step.key);
    if (existing) {
      existing.status = "running";
      existing.startedAt = now;
    } else {
      this.steps.push({
        stepKey: step.key,
        stepOrder: step.order,
        label: step.label,
        status: "running",
        startedAt: now,
        processedCount: 0,
        successCount: 0,
        failedCount: 0,
      });
    }

    if (!this.supabase || !this.runId) return;

    try {
      await this.supabase.from("automation_run_steps").upsert(
        {
          run_id: this.runId,
          step_key: step.key,
          step_order: step.order,
          label: step.label,
          status: "running",
          started_at: now,
        },
        { onConflict: "run_id,step_key" }
      );
      await this.supabase
        .from("automation_runs")
        .update({
          current_step: step.key,
          last_heartbeat_at: now,
        })
        .eq("id", this.runId);
    } catch {
      // Non-fatal observability update
    }
  }

  async heartbeat(stepKey?: string): Promise<void> {
    if (!this.supabase || !this.runId) return;
    try {
      const payload: Record<string, unknown> = {
        last_heartbeat_at: new Date().toISOString(),
      };
      if (stepKey) payload.current_step = stepKey;
      await this.supabase.from("automation_runs").update(payload).eq("id", this.runId);
    } catch {
      // Non-fatal heartbeat update
    }
  }

  async finishStep(
    step: StepDefinition,
    status: Exclude<StepStatus, "pending" | "running">,
    progress: StepProgress = {}
  ): Promise<void> {
    const now = new Date().toISOString();
    const startedMs = this.stepStartTimes.get(step.key);
    const durationMs = startedMs ? Math.max(0, Date.now() - startedMs) : 0;

    if (status === "completed" || status === "skipped") {
      this.completedStepCount += 1;
    } else if (status === "failed") {
      this.failedStepCount += 1;
    }

    const existing = this.steps.find((s) => s.stepKey === step.key);
    const updated: RecordedStepState = {
      stepKey: step.key,
      stepOrder: step.order,
      label: step.label,
      status,
      startedAt: existing?.startedAt ?? now,
      finishedAt: now,
      durationMs,
      processedCount: progress.processedCount ?? 0,
      totalCount: progress.totalCount,
      successCount: progress.successCount ?? 0,
      failedCount: progress.failedCount ?? 0,
      summaryJson: progress.summaryJson,
      errorCode: progress.errorCode,
      errorMessage: progress.errorMessage,
    };
    if (existing) {
      Object.assign(existing, updated);
    } else {
      this.steps.push(updated);
    }

    if (!this.supabase || !this.runId) return;

    try {
      await this.supabase.from("automation_run_steps").upsert(
        {
          run_id: this.runId,
          step_key: step.key,
          step_order: step.order,
          label: step.label,
          status,
          finished_at: now,
          duration_ms: durationMs,
          processed_count: updated.processedCount,
          total_count: updated.totalCount ?? null,
          success_count: updated.successCount,
          failed_count: updated.failedCount,
          summary_json: updated.summaryJson ?? null,
          error_code: updated.errorCode ?? null,
          error_message: updated.errorMessage ?? null,
        },
        { onConflict: "run_id,step_key" }
      );
      await this.supabase
        .from("automation_runs")
        .update({
          processed_count: this.completedStepCount + this.failedStepCount,
          success_count: this.completedStepCount,
          failed_count: this.failedStepCount,
          last_heartbeat_at: now,
        })
        .eq("id", this.runId);
    } catch {
      // Non-fatal observability update
    }
  }

  async emitEvent(params: {
    stepKey?: string;
    severity?: EventSeverity;
    eventType: string;
    message: string;
    errorCode?: string;
    durationMs?: number;
    recordRef?: string;
  }): Promise<void> {
    this.eventSeq += 1;
    const occurredAt = new Date().toISOString();
    const event: RecordedEvent = {
      eventId: `${this.correlationId}-${this.eventSeq}-${params.eventType}`,
      workflowKey: this.workflowKey,
      stepKey: params.stepKey,
      severity: params.severity ?? "info",
      eventType: params.eventType,
      message: params.message,
      errorCode: params.errorCode,
      durationMs: params.durationMs,
      recordRef: params.recordRef,
      occurredAt,
    };
    this.events.push(event);

    if (!this.supabase || !this.runId) return;

    try {
      await this.supabase.from("automation_events").insert({
        event_id: event.eventId,
        run_id: this.runId,
        workflow_key: event.workflowKey,
        step_key: event.stepKey ?? null,
        severity: event.severity,
        event_type: event.eventType,
        message: event.message,
        error_code: event.errorCode ?? null,
        duration_ms: event.durationMs ?? null,
        record_ref: event.recordRef ?? null,
        occurred_at: event.occurredAt,
      });
    } catch {
      // Non-fatal event insert
    }
  }

  async finishRun(status: RunFinalStatus, outcome: string, summaryMessage: string): Promise<void> {
    this.finalStatus = status;
    const now = new Date().toISOString();

    await this.emitEvent({
      severity: status === "failed" ? "error" : status === "partially_completed" ? "warn" : "info",
      eventType: `run.${status}`,
      message: summaryMessage,
    });

    if (!this.supabase || !this.runId) return;

    try {
      await this.supabase
        .from("automation_runs")
        .update({
          status,
          outcome,
          finished_at: now,
          last_heartbeat_at: now,
          processed_count: this.completedStepCount + this.failedStepCount,
          success_count: this.completedStepCount,
          failed_count: this.failedStepCount,
        })
        .eq("id", this.runId);
    } catch {
      // Non-fatal run finalization
    }
  }
}
