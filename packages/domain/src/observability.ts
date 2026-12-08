import { z } from "zod";

export const WorkflowExecutionStatusSchema = z.enum([
  "pending",
  "queued",
  "running",
  "completed",
  "partially_completed",
  "failed",
  "cancelled",
  "skipped",
  "retrying",
  "paused",
  "unknown_stale",
]);

export type WorkflowExecutionStatus = z.infer<typeof WorkflowExecutionStatusSchema>;

export const StepExecutionStatusSchema = z.enum([
  "pending",
  "running",
  "completed",
  "failed",
  "skipped",
  "cancelled",
]);

export type StepExecutionStatus = z.infer<typeof StepExecutionStatusSchema>;

export const ACTIVE_RUN_STATUSES: ReadonlySet<WorkflowExecutionStatus> = new Set([
  "pending",
  "queued",
  "running",
  "retrying",
]);

export function detectEffectiveRunStatus(
  run: {
    status: WorkflowExecutionStatus;
    startedAt: string;
    lastHeartbeatAt?: string | null;
    staleTimeoutMinutes?: number;
  },
  nowMs: number = Date.now()
): { effectiveStatus: WorkflowExecutionStatus; isStale: boolean; staleReason?: string } {
  const timeoutMin = run.staleTimeoutMinutes ?? 10;
  const startedMs = Date.parse(run.startedAt);

  if (run.status === "queued" && Number.isFinite(startedMs)) {
    const queuedAgeMin = (nowMs - startedMs) / 60_000;
    if (queuedAgeMin > 15) {
      return {
        effectiveStatus: "unknown_stale",
        isStale: true,
        staleReason: `Queued for ${Math.round(queuedAgeMin)}m without runner pickup (>15m threshold).`,
      };
    }
  }

  if (run.status === "running" || run.status === "retrying") {
    const refIso = run.lastHeartbeatAt || run.startedAt;
    const refMs = Date.parse(refIso);
    if (Number.isFinite(refMs)) {
      const silentMin = (nowMs - refMs) / 60_000;
      if (silentMin > timeoutMin) {
        return {
          effectiveStatus: "unknown_stale",
          isStale: true,
          staleReason: `No heartbeat for ${Math.round(silentMin)}m (>${timeoutMin}m threshold).`,
        };
      }
    }
  }

  return {
    effectiveStatus: run.status,
    isStale: run.status === "unknown_stale",
  };
}

export function formatHonestProgress(params: {
  processedCount: number;
  totalCount?: number | null;
  completedSteps?: number;
  totalSteps?: number;
}): { mode: "measurable" | "indeterminate"; label: string } {
  if (typeof params.totalCount === "number" && params.totalCount > 0) {
    return {
      mode: "measurable",
      label: `${params.processedCount} / ${params.totalCount} records`,
    };
  }
  if (typeof params.totalSteps === "number" && params.totalSteps > 0) {
    return {
      mode: "measurable",
      label: `Step ${params.completedSteps ?? 0} of ${params.totalSteps}`,
    };
  }
  return {
    mode: "indeterminate",
    label:
      params.processedCount > 0
        ? `${params.processedCount} records processed (total unknown)`
        : "In progress (total work unknown)",
  };
}
