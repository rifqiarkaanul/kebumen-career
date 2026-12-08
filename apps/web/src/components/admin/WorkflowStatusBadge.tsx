"use client";

import { Badge } from "@openai/apps-sdk-ui/components/Badge";
import type { WorkflowExecutionStatus } from "@kebumen-career/domain";

const STATUS_META: Record<
  WorkflowExecutionStatus,
  { label: string; color: "secondary" | "info" | "success" | "warning" | "danger" }
> = {
  pending: { label: "Pending", color: "secondary" },
  queued: { label: "Queued", color: "info" },
  running: { label: "Running", color: "info" },
  retrying: { label: "Retrying", color: "warning" },
  paused: { label: "Paused", color: "secondary" },
  completed: { label: "Completed", color: "success" },
  partially_completed: { label: "Partial", color: "warning" },
  failed: { label: "Failed", color: "danger" },
  cancelled: { label: "Cancelled", color: "secondary" },
  skipped: { label: "Skipped", color: "secondary" },
  unknown_stale: { label: "Stale / Unknown", color: "danger" },
};

export function WorkflowStatusBadge({ status }: { status: string }) {
  const meta =
    STATUS_META[status as WorkflowExecutionStatus] ?? STATUS_META.unknown_stale;
  return <Badge color={meta.color}>{meta.label}</Badge>;
}
